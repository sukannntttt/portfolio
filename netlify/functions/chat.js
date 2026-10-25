// netlify/functions/chat.js
// Security: rate limiting, origin validation, input sanitization
// API key stored in Netlify environment variable: OPENROUTER_API_KEY

const RATE_LIMIT_WINDOW = 60 * 1000; // 1 minute
const RATE_LIMIT_MAX = 10; // max requests per window per IP
const MAX_MESSAGE_LENGTH = 500;
const MAX_HISTORY = 10;
const ALLOWED_ORIGINS = [
  "https://portfoliosukant.netlify.app",
  "https://sukantrai.com",
];

// In-memory rate limit store (resets on deploy)
const rateLimitStore = new Map();

function getIP(event) {
  const forwarded = event.headers["x-forwarded-for"];
  if (forwarded) return forwarded.split(",")[0].trim();
  return event.headers["x-real-ip"] || "unknown";
}

function checkRateLimit(ip) {
  const now = Date.now();
  const record = rateLimitStore.get(ip);
  if (!record) {
    rateLimitStore.set(ip, { count: 1, start: now });
    return true;
  }
  if (now - record.start > RATE_LIMIT_WINDOW) {
    rateLimitStore.set(ip, { count: 1, start: now });
    return true;
  }
  record.count++;
  if (record.count > RATE_LIMIT_MAX) return false;
  return true;
}

function sanitize(str) {
  if (typeof str !== "string") return "";
  return str
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#x27;");
}

function isValidOrigin(event, allowedOrigins) {
  const origin = event.headers.origin || "";
  if (!origin) return true; // local development
  return allowedOrigins.includes(origin);
}

exports.handler = async (event) => {
  const isCORS = event.httpMethod === "OPTIONS";

  const baseHeaders = {
    "Content-Type": "application/json",
    "Access-Control-Allow-Origin": "*",
    "X-Content-Type-Options": "nosniff",
    "X-Frame-Options": "DENY",
    "Cache-Control": "no-store",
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
  if (!isValidOrigin(event, ALLOWED_ORIGINS)) {
    return {
      statusCode: 403,
      headers: baseHeaders,
      body: JSON.stringify({ error: "Forbidden" }),
    };
  }

  // Rate limiting by IP
  const ip = getIP(event);
  if (!checkRateLimit(ip)) {
    return {
      statusCode: 429,
      headers: baseHeaders,
      body: JSON.stringify({ error: "Too many requests. Please wait a moment." }),
    };
  }

  // Parse and validate body
  let body;
  try {
    body = JSON.parse(event.body);
  } catch {
    return {
      statusCode: 400,
      headers: baseHeaders,
      body: JSON.stringify({ error: "Invalid request format" }),
    };
  }

  const message = body.message;
  if (typeof message !== "string" || message.trim().length === 0) {
    return {
      statusCode: 400,
      headers: baseHeaders,
      body: JSON.stringify({ error: "Message is required" }),
    };
  }

  if (message.length > MAX_MESSAGE_LENGTH) {
    return {
      statusCode: 400,
      headers: baseHeaders,
      body: JSON.stringify({ error: `Message must be under ${MAX_MESSAGE_LENGTH} characters` }),
    };
  }

  const apiKey = process.env.OPENROUTER_API_KEY;
  if (!apiKey) {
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
    const groqRes = await fetch("https://openrouter.ai/api/v1/chat/completions", {
      method: "POST",
      headers: {
        "Authorization": `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: "meta-llama/llama-3.1-8b-instruct",
        messages: [
          { role: "system", content: systemPrompt },
          { role: "user", content: sanitize(message) },
        ],
        max_tokens: 500,
        temperature: 0.7,
      }),
    });

    const data = await groqRes.json();
    const content = data.choices?.[0]?.message?.content || "Sorry, I couldn't generate a response.";

    return {
      statusCode: 200,
      headers: baseHeaders,
      body: JSON.stringify({ reply: content }),
    };
  } catch (err) {
    return {
      statusCode: 502,
      headers: baseHeaders,
      body: JSON.stringify({ error: "Service temporarily unavailable" }),
    };
  }
};
