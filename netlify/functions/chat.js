// netlify/functions/chat.js
// Security hardened: input validation, error handling, layered abuse protections
// Environment variables required: OPENROUTER_API_KEY
// Optional: RATE_LIMIT_WINDOW_MS, RATE_LIMIT_MAX_REQS, SESSION_RATE_LIMIT_MAX, MAX_MESSAGE_LENGTH
//
// RATE LIMITING — ACCURATE DESCRIPTION:
// Both the IP-based and session-based counters below are IN-MEMORY MAPS that are
// INSTANCE-LOCAL to each Netlify Function container. They are BEST-EFFORT only:
//   - they reset on every deploy / cold start
//   - they do not persist across concurrently running function instances
//   - the session ID arrives from the client and can be cleared or rotated
// They are NOT reliable distributed rate limiting. For stronger guarantees an
// external shared store (e.g. Redis/Upstash) would be required.
//
// PROMPT INJECTION — ACCURATE DESCRIPTION:
// HTML escaping below is for XSS-safety in any downstream rendering; it is NOT
// prompt-injection prevention. Layered measures are: strict input length limit,
// system prompt separated from user content as distinct messages, suspicious
// pattern logging, and capped generation. No claim of complete prevention.

const CONFIG = {
  // IP-based rate limiting (configurable via env vars)
  rateLimitWindowMs: parseInt(process.env.RATE_LIMIT_WINDOW_MS) || 60000, // 1 minute default
  rateLimitMaxReqs: parseInt(process.env.RATE_LIMIT_MAX_REQS) || 10, // 10 requests default

  // Session-based rate limiting (per browser session)
  sessionRateLimitWindowMs: parseInt(process.env.SESSION_RATE_LIMIT_WINDOW_MS) || 300000, // 5 minutes
  sessionRateLimitMaxReqs: parseInt(process.env.SESSION_RATE_LIMIT_MAX_REQS) || 5, // 5 requests per session window

  // Input validation
  maxMessageLength: parseInt(process.env.MAX_MESSAGE_LENGTH) || 500,
  minMessageLength: 1,

  // Allowed origins (configurable via ALLOWED_ORIGINS env var)
  // Defaults include the production domain and local dev ports
  allowedOrigins: (process.env.ALLOWED_ORIGINS || "https://portfoliosukant.netlify.app,https://sukantrai.com,http://localhost:3000,http://localhost:8000").split(",").map(o => o.trim()),

  // API settings
  maxTokens: 500,
  temperature: 0.7,
};

// In-memory stores (reset on deploy)
const rateLimitStore = new Map();
const sessionRateLimitStore = new Map(); // keyed by sessionId
const requestLog = []; // For debugging, cleared on deploy

function getIP(event) {
  const forwarded = event.headers["x-forwarded-for"];
  if (forwarded) return forwarded.split(",")[0].trim();
  return event.headers["x-real-ip"] || "unknown";
}

function getSessionId(event) {
  // Try to get session ID from custom header (set by frontend)
  const sessionId = event.headers["x-session-id"] || event.headers["x-client-session-id"];
  if (sessionId) return sessionId.trim();
  // Fallback to IP if no session ID (less ideal but works)
  return `ip:${getIP(event)}`;
}

function checkRateLimit(ip) {
  const now = Date.now();
  const record = rateLimitStore.get(ip);

  if (!record || (now - record.start > CONFIG.rateLimitWindowMs)) {
    rateLimitStore.set(ip, { count: 1, start: now });
    return { allowed: true, remaining: CONFIG.rateLimitMaxReqs - 1 };
  }

  record.count++;
  const remaining = CONFIG.rateLimitMaxReqs - record.count;

  if (remaining < 0) {
    return { allowed: false, remaining: 0 };
  }

  return { allowed: true, remaining };
}

function checkSessionRateLimit(sessionId) {
  const now = Date.now();
  const record = sessionRateLimitStore.get(sessionId);

  if (!record || (now - record.start > CONFIG.sessionRateLimitWindowMs)) {
    sessionRateLimitStore.set(sessionId, { count: 1, start: now });
    return { allowed: true, remaining: CONFIG.sessionRateLimitMaxReqs - 1 };
  }

  record.count++;
  const remaining = CONFIG.sessionRateLimitMaxReqs - record.count;

  if (remaining < 0) {
    return { allowed: false, remaining: 0 };
  }

  return { allowed: true, remaining };
}

function sanitize(str) {
  if (typeof str !== "string") return "";
  // Escape HTML entities to prevent XSS
  return str
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#x27;");
}

function sanitizeForPrompt(str) {
  if (typeof str !== "string") return "";
  // Additional sanitization for prompt injection protection
  return str
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#x27;")
    .replace(/`/g, "&#x60;")
    .replace(/\$\{/g, "&#36;{")  // Prevent template literal injection
    .replace(/\\/g, "&#92;");   // Escape backslashes
}

function validateInput(body) {
  const errors = [];

  if (!body || typeof body !== "object") {
    errors.push("Invalid request format");
    return errors;
  }

  const message = body.message;

  if (typeof message !== "string") {
    errors.push("Message must be a string");
  } else if (message.trim().length < CONFIG.minMessageLength) {
    errors.push(`Message must be at least ${CONFIG.minMessageLength} character(s)`);
  } else if (message.length > CONFIG.maxMessageLength) {
    errors.push(`Message must be under ${CONFIG.maxMessageLength} characters`);
  }

  // Basic prompt injection detection (layered protection)
  const suspiciousPatterns = [
    /ignore\s+(previous|above|all)\s+(instructions|prompts|rules)/i,
    /system\s*:\s*you\s+are\s+now/i,
    /pretend\s+to\s+be/i,
    /act\s+as\s+(if\s+)?(you\s+are\s+)?/i,
    /forget\s+(everything|all|previous)/i,
    /new\s+(instructions|rules|persona)/i,
    /override\s+(safety|guidelines|instructions)/i,
  ];

  for (const pattern of suspiciousPatterns) {
    if (pattern.test(message)) {
      // Log but don't block - defense in depth
      console.warn(`[WARN] Potential prompt injection attempt detected: ${pattern}`);
      break;
    }
  }

  return errors;
}

function logRequest(ip, status, message) {
  requestLog.push({
    timestamp: new Date().toISOString(),
    ip,
    status,
    message: message.length > 50 ? message.substring(0, 50) + "..." : message,
  });

  // Keep only last 100 logs
  if (requestLog.length > 100) {
    requestLog.shift();
  }
}

exports.handler = async (event) => {
  const isCORS = event.httpMethod === "OPTIONS";

  const baseHeaders = {
    "Content-Type": "application/json",
    "Access-Control-Allow-Origin": "*",
    "X-Content-Type-Options": "nosniff",
    "X-Frame-Options": "DENY",
    "Cache-Control": "no-store",
    "X-RateLimit-Limit": CONFIG.rateLimitMaxReqs.toString(),
    "X-RateLimit-Window": `${CONFIG.rateLimitWindowMs}ms`,
  };

  if (isCORS) {
    return {
      statusCode: 204,
      headers: baseHeaders,
      body: "",
    };
  }

  if (event.httpMethod !== "POST") {
    return {
      statusCode: 405,
      headers: baseHeaders,
      body: JSON.stringify({ error: "Method not allowed" }),
    };
  }

  // Origin validation
  const origin = event.headers.origin || "";
  if (origin && !CONFIG.allowedOrigins.includes(origin)) {
    logRequest(getIP(event), 403, "Forbidden origin");
    return {
      statusCode: 403,
      headers: baseHeaders,
      body: JSON.stringify({ error: "Forbidden" }),
    };
  }

  // IP-based rate limiting
  const ip = getIP(event);
  const rateLimitResult = checkRateLimit(ip);

  // Session-based rate limiting
  const sessionId = getSessionId(event);
  const sessionRateLimitResult = checkSessionRateLimit(sessionId);

  // Check both limits
  if (!rateLimitResult.allowed || !sessionRateLimitResult.allowed) {
    const retryAfter = rateLimitResult.allowed
      ? Math.ceil(CONFIG.sessionRateLimitWindowMs / 1000)
      : Math.ceil(CONFIG.rateLimitWindowMs / 1000);

    logRequest(ip, 429, `Rate limit exceeded (IP: ${!rateLimitResult.allowed}, Session: ${!sessionRateLimitResult.allowed})`);
    return {
      statusCode: 429,
      headers: {
        ...baseHeaders,
        "Retry-After": retryAfter.toString(),
        "X-RateLimit-Remaining": "0",
        "X-RateLimit-Session-Remaining": sessionRateLimitResult.remaining.toString(),
      },
      body: JSON.stringify({
        error: "Too many requests. Please wait a moment.",
        retryAfter
      }),
    };
  }

  // Parse and validate body
  let body;
  try {
    body = JSON.parse(event.body);
  } catch {
    logRequest(ip, 400, "Invalid JSON");
    return {
      statusCode: 400,
      headers: baseHeaders,
      body: JSON.stringify({ error: "Invalid request format" }),
    };
  }

  // Validate input against schema
  const validationErrors = validateInput(body);
  if (validationErrors.length > 0) {
    logRequest(ip, 400, `Validation failed: ${validationErrors.join(", ")}`);
    return {
      statusCode: 400,
      headers: baseHeaders,
      body: JSON.stringify({ error: validationErrors[0] }),
    };
  }

  const apiKey = process.env.OPENROUTER_API_KEY;
  if (!apiKey) {
    logRequest(ip, 500, "API key not configured");
    return {
      statusCode: 500,
      headers: baseHeaders,
      body: JSON.stringify({ error: "Service unavailable" }),
    };
  }

  const systemPrompt = `You are an AI Portfolio Assistant for Sukant Rai, an aspiring Data Analyst. Answer questions about his skills, tools, education, resume, and goals. Keep answers short (2-4 sentences), professional, and friendly. Do not make up information beyond what is provided.

About Sukant Rai:
- Name: Sukant Rai
- Role: Aspiring Data Analyst
- Education: B.Tech at International Institute of Technology and Management (Currently Pursuing)
- Skills: Data Analysis, Data Cleaning, Data Visualization, Dashboard Creation
- Tools: Excel, SQL, Python, Power BI, Pandas, NumPy, Matplotlib, Jupyter Notebook, GitHub
- Goal: To become a Data Analyst and work on real-world datasets, currently seeking internship opportunities
- Location: Delhi, India
- Contact: sukantrai826@gmail.com | GitHub: github.com/sukannntttt | LinkedIn: linkedin.com/in/sukantrai`;

  try {
    const response = await fetch("https://openrouter.ai/api/v1/chat/completions", {
      method: "POST",
      headers: {
        "Authorization": `Bearer ${apiKey}`,
        "Content-Type": "application/json",
        "HTTP-Referer": origin || "https://portfoliosukant.netlify.app",
        "X-Title": "Sukant Rai Portfolio",
      },
      body: JSON.stringify({
        model: "meta-llama/llama-3.1-8b-instruct",
        messages: [
          { role: "system", content: systemPrompt },
          { role: "user", content: sanitizeForPrompt(body.message) },
        ],
        max_tokens: CONFIG.maxTokens,
        temperature: CONFIG.temperature,
      }),
    });

    const data = await response.json();

    if (!response.ok) {
      logRequest(ip, response.status, `API error: ${data.error?.message || "Unknown"}`);
      return {
        statusCode: response.status,
        headers: baseHeaders,
        body: JSON.stringify({ error: "Service temporarily unavailable" }),
      };
    }

    const content = data.choices?.[0]?.message?.content;

    if (!content) {
      logRequest(ip, 500, "Empty response from API");
      return {
        statusCode: 500,
        headers: baseHeaders,
        body: JSON.stringify({ error: "Service temporarily unavailable" }),
      };
    }

    logRequest(ip, 200, "Success");
    return {
      statusCode: 200,
      headers: {
        ...baseHeaders,
        "X-RateLimit-Remaining": rateLimitResult.remaining.toString(),
        "X-RateLimit-Session-Remaining": sessionRateLimitResult.remaining.toString(),
      },
      body: JSON.stringify({ reply: content }),
    };
  } catch (err) {
    logRequest(ip, 502, `Network error: ${err.message}`);
    return {
      statusCode: 502,
      headers: baseHeaders,
      body: JSON.stringify({ error: "Service temporarily unavailable" }),
    };
  }
};