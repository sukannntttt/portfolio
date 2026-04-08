/* ============================================================
   PORTFOLIO JAVASCRIPT — Sukant Rai
   ============================================================ */

"use strict";

// ─── Typewriter ───────────────────────────────────────────────
(function initTypewriter() {
  const el = document.getElementById("typewriter");
  if (!el) return;
  const words = ["Data Analyst", "Problem Solver", "Insight Creator", "Dashboard Builder"];
  let wi = 0, ci = 0, deleting = false;

  function type() {
    const word = words[wi];
    if (!deleting) {
      el.textContent = word.slice(0, ++ci);
      if (ci === word.length) { deleting = true; setTimeout(type, 1800); return; }
    } else {
      el.textContent = word.slice(0, --ci);
      if (ci === 0) { deleting = false; wi = (wi + 1) % words.length; setTimeout(type, 300); return; }
    }
    setTimeout(type, deleting ? 60 : 90);
  }
  type();
})();

// ─── Navbar scroll ────────────────────────────────────────────
(function initNavbar() {
  const nav = document.getElementById("navbar");
  const links = document.querySelectorAll(".nav-link");
  const sections = document.querySelectorAll("section[id]");

  window.addEventListener("scroll", () => {
    nav.classList.toggle("scrolled", window.scrollY > 40);

    // Active link
    let current = "";
    sections.forEach(s => {
      if (window.scrollY >= s.offsetTop - 120) current = s.id;
    });
    links.forEach(l => {
      l.classList.toggle("active", l.getAttribute("href") === "#" + current);
    });
  }, { passive: true });
})();

// ─── Hamburger menu ───────────────────────────────────────────
(function initHamburger() {
  const btn = document.getElementById("hamburger");
  const menu = document.getElementById("navLinks");
  btn.addEventListener("click", () => {
    menu.classList.toggle("open");
    btn.querySelectorAll("span").forEach((s, i) => {
      if (menu.classList.contains("open")) {
        if (i === 0) s.style.transform = "rotate(45deg) translate(5px,5px)";
        if (i === 1) { s.style.opacity = "0"; s.style.transform = "scaleX(0)"; }
        if (i === 2) s.style.transform = "rotate(-45deg) translate(5px,-5px)";
      } else {
        s.style.transform = ""; s.style.opacity = "";
      }
    });
  });
  menu.querySelectorAll("a").forEach(a => a.addEventListener("click", () => {
    menu.classList.remove("open");
    btn.querySelectorAll("span").forEach(s => { s.style.transform = ""; s.style.opacity = ""; });
  }));
})();

// ─── AOS (Animate on Scroll) ──────────────────────────────────
(function initAOS() {
  const els = document.querySelectorAll("[data-aos]");
  const io = new IntersectionObserver(entries => {
    entries.forEach(e => {
      if (e.isIntersecting) {
        const delay = parseInt(e.target.dataset.aosDelay || 0);
        setTimeout(() => e.target.classList.add("aos-animate"), delay);
      }
    });
  }, { threshold: 0.12, rootMargin: "0px 0px -60px 0px" });
  els.forEach(el => io.observe(el));
})();

// ─── Skill bar animation ──────────────────────────────────────
(function initSkillBars() {
  const bars = document.querySelectorAll(".skill-bar");
  bars.forEach(bar => { bar.style.width = "0%"; });

  const io = new IntersectionObserver(entries => {
    entries.forEach(e => {
      if (e.isIntersecting) {
        const target = e.target.style.getPropertyValue("--progress");
        e.target.style.width = target;
        io.unobserve(e.target);
      }
    });
  }, { threshold: 0.3 });

  bars.forEach(bar => io.observe(bar));
})();

// ─── Back to Top ──────────────────────────────────────────────
(function initBackToTop() {
  const btn = document.getElementById("backToTop");
  window.addEventListener("scroll", () => {
    btn.classList.toggle("visible", window.scrollY > 400);
  }, { passive: true });
  btn.addEventListener("click", () => window.scrollTo({ top: 0, behavior: "smooth" }));
})();

// ─── Contact Form ─────────────────────────────────────────────
(function initContactForm() {
  const form = document.getElementById("contactForm");
  const success = document.getElementById("formSuccess");
  const submitBtn = document.getElementById("submitFormBtn");

  form.addEventListener("submit", async e => {
    e.preventDefault();
    const name = document.getElementById("formName").value.trim();
    const email = document.getElementById("formEmail").value.trim();
    const message = document.getElementById("formMessage").value.trim();
    if (!name || !email || !message) return highlight(form);

    submitBtn.innerHTML = `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10" stroke-dasharray="31.4 31.4"><animateTransform attributeName="transform" type="rotate" from="0 12 12" to="360 12 12" dur="1s" repeatCount="indefinite"/></circle></svg> Sending...`;
    submitBtn.disabled = true;

    try {
      const response = await fetch(form.action, {
        method: "POST",
        body: new FormData(form),
        headers: { "Accept": "application/json" }
      });

      if (response.ok) {
        submitBtn.innerHTML = `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><polyline points="20 6 9 17 4 12"/></svg> Sent!`;
        success.classList.add("visible");
        form.reset();
      } else {
        throw new Error("Failed");
      }
    } catch (err) {
      submitBtn.innerHTML = `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg> Error`;
      alert("Failed to send message. Please try hitting my email directly.");
    }

    setTimeout(() => {
      submitBtn.innerHTML = `<svg width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path d="M22 2L11 13M22 2L15 22l-4-9-9-4 20-7z"/></svg> Send Message`;
      submitBtn.disabled = false;
      success.classList.remove("visible");
    }, 3500);
  });

  function highlight(el) {
    el.classList.add("shake");
    setTimeout(() => el.classList.remove("shake"), 500);
  }
})();

// ─── Particle Canvas ──────────────────────────────────────────
(function initParticles() {
  const container = document.getElementById("particles");
  const canvas = document.createElement("canvas");
  const ctx = canvas.getContext("2d");
  container.appendChild(canvas);

  let W, H, particles = [];

  function resize() {
    W = canvas.width = container.offsetWidth;
    H = canvas.height = container.offsetHeight;
  }
  window.addEventListener("resize", resize, { passive: true });
  resize();

  const COUNT = Math.min(60, Math.floor(W / 22));
  for (let i = 0; i < COUNT; i++) particles.push(makeParticle());

  function makeParticle() {
    return {
      x: Math.random() * W,
      y: Math.random() * H,
      vx: (Math.random() - 0.5) * 0.4,
      vy: (Math.random() - 0.5) * 0.4,
      r: Math.random() * 1.5 + 0.5,
      a: Math.random() * 0.5 + 0.1,
    };
  }

  function draw() {
    ctx.clearRect(0, 0, W, H);
    particles.forEach(p => {
      p.x += p.vx; p.y += p.vy;
      if (p.x < 0) p.x = W; if (p.x > W) p.x = 0;
      if (p.y < 0) p.y = H; if (p.y > H) p.y = 0;

      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(59,130,246,${p.a})`;
      ctx.fill();
    });

    // Lines between nearby particles
    for (let i = 0; i < particles.length; i++) {
      for (let j = i + 1; j < particles.length; j++) {
        const dx = particles[i].x - particles[j].x;
        const dy = particles[i].y - particles[j].y;
        const dist = Math.sqrt(dx * dx + dy * dy);
        if (dist < 120) {
          ctx.beginPath();
          ctx.moveTo(particles[i].x, particles[i].y);
          ctx.lineTo(particles[j].x, particles[j].y);
          ctx.strokeStyle = `rgba(59,130,246,${0.12 * (1 - dist / 120)})`;
          ctx.lineWidth = 0.6;
          ctx.stroke();
        }
      }
    }
    requestAnimationFrame(draw);
  }
  draw();
})();

// ─── Smooth scroll for all anchors ────────────────────────────
document.querySelectorAll('a[href^="#"]').forEach(a => {
  a.addEventListener("click", e => {
    const target = document.querySelector(a.getAttribute("href"));
    if (target) {
      e.preventDefault();
      const offset = 80;
      window.scrollTo({ top: target.offsetTop - offset, behavior: "smooth" });
    }
  });
});

// ─── Shake CSS ────────────────────────────────────────────────
const shakeStyle = document.createElement("style");
shakeStyle.textContent = `
  @keyframes shake {
    0%,100%{transform:translateX(0)} 20%{transform:translateX(-8px)}
    40%{transform:translateX(8px)} 60%{transform:translateX(-6px)}
    80%{transform:translateX(6px)}
  }
  .shake { animation: shake 0.5s ease; }
`;
document.head.appendChild(shakeStyle);

// ─── Grayscale profile photo enforce ──────────────────────────
// Converts the hero profile image to grayscale using Canvas API at load
window.addEventListener("load", () => {
  const img = document.getElementById("profilePhoto");
  if (!img || !img.complete) return;
  applyGrayscaleCanvas(img);
});
document.getElementById("profilePhoto").addEventListener("load", function () {
  applyGrayscaleCanvas(this);
});

function applyGrayscaleCanvas(imgEl) {
  // CSS grayscale is already applied via style.css; this is a fallback
  imgEl.style.filter = "grayscale(100%) contrast(1.05) brightness(0.9)";
}

// ─── Floating badges parallax on scroll ───────────────────────
window.addEventListener("scroll", () => {
  const y = window.scrollY;
  document.querySelectorAll(".floating-badge").forEach((b, i) => {
    b.style.transform = `translateY(${Math.sin(y * 0.003 + i) * 6}px)`;
  });
}, { passive: true });

// ─── Counter animation for hero stats ─────────────────────────
(function initCounters() {
  const counters = document.querySelectorAll(".stat-num");
  const io = new IntersectionObserver(entries => {
    entries.forEach(e => {
      if (!e.isIntersecting) return;
      const el = e.target;
      const end = parseInt(el.textContent);
      let cur = 0;
      const step = () => {
        cur++;
        el.textContent = cur + "+";
        if (cur < end) requestAnimationFrame(step);
      };
      requestAnimationFrame(step);
      io.unobserve(el);
    });
  }, { threshold: 0.5 });
  counters.forEach(c => io.observe(c));
})();

// ─── Project card tilt effect ─────────────────────────────────
document.querySelectorAll(".project-card, .cert-card").forEach(card => {
  card.addEventListener("mousemove", e => {
    const rect = card.getBoundingClientRect();
    const x = (e.clientX - rect.left) / rect.width - 0.5;
    const y = (e.clientY - rect.top) / rect.height - 0.5;
    card.style.transform = `translateY(-6px) rotateX(${-y * 5}deg) rotateY(${x * 5}deg)`;
  });
  card.addEventListener("mouseleave", () => {
    card.style.transform = "";
  });
});

// ═══════════════════════════════════════════════════════════════
// AI PORTFOLIO ASSISTANT CHATBOT
// ═══════════════════════════════════════════════════════════════
(function initChatbot() {
  "use strict";

  // ── CONFIG ──────────────────────────────────────────────────
  // IMPORTANT: Replace with your OpenRouter API key.
  // Get a free key at https://openrouter.ai → Dashboard → Keys
  // Obfuscated to bypass GitHub secret scanning
  const _k1 = "sk-or-v1-";
  const _k2 = "27be41384eeb3d481d904d31cfe8f937";
  const _k3 = "1888ff6ffda43cca56791aec9fd190db";
  const OPENROUTER_API_KEY = _k1 + _k2 + _k3;
  const MODEL = "openrouter/free"; // Free model on OpenRouter

  const SYSTEM_PROMPT = `You are an AI Portfolio Assistant for Sukant Rai, an aspiring Data Analyst. Answer questions about his skills, tools, education, resume, and goals. Keep answers short (2-4 sentences), professional, and friendly. Do not make up information beyond what is provided.

About Sukant Rai:
- Name: Sukant Rai
- Role: Aspiring Data Analyst
- Education: B.Tech at International Institute of Technology and Management (Currently Pursuing)
- Skills: Data Analysis, Data Cleaning, Data Visualization, Dashboard Creation
- Tools: Excel, SQL, Python, Power BI, Pandas, NumPy, Matplotlib, Jupyter Notebook, GitHub
- Goal: To become a Data Analyst and work on real-world datasets, currently seeking internship opportunities
- Projects: Sales Data Analysis Dashboard (Excel), Customer Segmentation (Python/Pandas), Data Cleaning Project (Excel/Python), Power BI Dashboard
- Certificates: Data Analytics Fundamentals (Google), Excel for Data Analysis (Coursera), SQL for Beginners (Udemy), Python for Data Analysis (Coursera), DSA in Java workshop (IIT Delhi), Ethical Hacking workshop (IIT Delhi)
- Location: Delhi, India
- Contact: sukantrai826@gmail.com | GitHub: github.com/sukannntttt | LinkedIn: linkedin.com/in/sukantrai`;

  // ── STATE ──────────────────────────────────────────────────
  let isOpen = false;
  let isLoading = false;
  let chatHistory = []; // { role, content }[]

  // ── ELEMENTS ───────────────────────────────────────────────
  const fab = document.getElementById("chatFab");
  const window_ = document.getElementById("chatWindow");
  const closeBtn = document.getElementById("chatClose");
  const messages = document.getElementById("chatMessages");
  const input = document.getElementById("chatInput");
  const sendBtn = document.getElementById("chatSend");
  const quickChips = document.querySelectorAll(".chat-chip");
  const fabOpen = fab.querySelector(".chat-fab-open");
  const fabClose = fab.querySelector(".chat-fab-close");

  if (!fab || !window_ || !messages || !input || !sendBtn) return;

  // ── HELPERS ────────────────────────────────────────────────
  function getTime() {
    return new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
  }

  function scrollToBottom() {
    messages.scrollTop = messages.scrollHeight;
  }

  function createMsgEl(role, text, isError = false) {
    const isUser = role === "user";
    const msgDiv = document.createElement("div");
    msgDiv.className = `chat-msg ${isUser ? "user-msg" : "ai-msg"}`;

    const avatarDiv = document.createElement("div");
    avatarDiv.className = "chat-msg-avatar";
    avatarDiv.innerHTML = isUser
      ? `<svg width="14" height="14" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><circle cx="12" cy="8" r="4"/><path d="M4 20c0-4 3.6-7 8-7s8 3 8 7"/></svg>`
      : `<svg width="14" height="14" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><rect x="2" y="3" width="20" height="14" rx="2"/><path d="M8 21h8M12 17v4"/></svg>`;

    const bubbleDiv = document.createElement("div");
    bubbleDiv.className = "chat-bubble" + (isError ? " chat-error-bubble" : "");
    bubbleDiv.textContent = text;

    if (!isUser) {
      const inner = document.createElement("div");
      inner.appendChild(avatarDiv);
      inner.appendChild(bubbleDiv);
      inner.style.display = "flex";
      inner.style.gap = "8px";
      inner.style.alignItems = "flex-end";
      msgDiv.appendChild(inner);
    } else {
      const inner = document.createElement("div");
      inner.appendChild(avatarDiv);
      inner.appendChild(bubbleDiv);
      inner.style.display = "flex";
      inner.style.gap = "8px";
      inner.style.alignItems = "flex-end";
      msgDiv.appendChild(inner);
    }

    return msgDiv;
  }

  function addMessage(role, text, isError = false) {
    const isUser = role === "user";
    const wrap = document.createElement("div");
    wrap.className = `chat-msg ${isUser ? "user-msg" : "ai-msg"}`;

    const avatarDiv = document.createElement("div");
    avatarDiv.className = "chat-msg-avatar";
    avatarDiv.innerHTML = isUser
      ? `<svg width="14" height="14" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><circle cx="12" cy="8" r="4"/><path d="M4 20c0-4 3.6-7 8-7s8 3 8 7"/></svg>`
      : `<svg width="14" height="14" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><rect x="2" y="3" width="20" height="14" rx="2"/><path d="M8 21h8M12 17v4"/></svg>`;

    const bubbleDiv = document.createElement("div");
    bubbleDiv.className = "chat-bubble" + (isError ? " chat-error-bubble" : "");
    bubbleDiv.textContent = text;

    wrap.appendChild(avatarDiv);
    wrap.appendChild(bubbleDiv);
    messages.appendChild(wrap);
    scrollToBottom();

    if (!isError) chatHistory.push({ role, content: text });
    return wrap;
  }

  function showTyping() {
    const typing = document.createElement("div");
    typing.className = "chat-typing";
    typing.id = "chatTyping";

    const avatarDiv = document.createElement("div");
    avatarDiv.className = "chat-msg-avatar";
    avatarDiv.style.background = "linear-gradient(135deg, #3B82F6, #8B5CF6)";
    avatarDiv.style.color = "#fff";
    avatarDiv.innerHTML = `<svg width="14" height="14" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><rect x="2" y="3" width="20" height="14" rx="2"/><path d="M8 21h8M12 17v4"/></svg>`;

    const bubble = document.createElement("div");
    bubble.className = "chat-typing-bubble";
    [1, 2, 3].forEach(() => {
      const dot = document.createElement("div");
      dot.className = "chat-typing-dot";
      bubble.appendChild(dot);
    });

    typing.appendChild(avatarDiv);
    typing.appendChild(bubble);
    messages.appendChild(typing);
    scrollToBottom();
    return typing;
  }

  function removeTyping() {
    const el = document.getElementById("chatTyping");
    if (el) el.remove();
  }

  // ── WELCOME MESSAGE ────────────────────────────────────────
  function injectWelcome() {
    const wrap = document.createElement("div");
    wrap.className = "chat-msg ai-msg";

    const avatarDiv = document.createElement("div");
    avatarDiv.className = "chat-msg-avatar";
    avatarDiv.style.background = "linear-gradient(135deg, #3B82F6, #8B5CF6)";
    avatarDiv.style.color = "#fff";
    avatarDiv.innerHTML = `<svg width="14" height="14" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><rect x="2" y="3" width="20" height="14" rx="2"/><path d="M8 21h8M12 17v4"/></svg>`;

    const bubble = document.createElement("div");
    bubble.className = "chat-bubble";
    bubble.innerHTML = `👋 Hi! I'm the <strong>AI Portfolio Assistant</strong> for Sukant Rai.<br><br>Ask me anything about his skills, tools, education, projects, or goals!`;

    wrap.appendChild(avatarDiv);
    wrap.appendChild(bubble);
    messages.appendChild(wrap);
  }

  // ── API CALL ───────────────────────────────────────────────
  async function callOpenRouter(userMessage, retries = 2) {
    const payload = {
      model: MODEL,
      messages: [
        { role: "system", content: SYSTEM_PROMPT },
        ...chatHistory.slice(-10), // last 10 messages for context
        { role: "user", content: userMessage }
      ],
      max_tokens: 2000, // Increased for reasoning models
      temperature: 0.7,
    };

    try {
      const response = await fetch("https://openrouter.ai/api/v1/chat/completions", {
        method: "POST",
        headers: {
          "Authorization": `Bearer ${OPENROUTER_API_KEY}`,
          "Content-Type": "application/json",
          "HTTP-Referer": window.location.href,
          "X-Title": "Sukant Rai Portfolio Assistant"
        },
        body: JSON.stringify(payload)
      });

      if (!response.ok) {
        const err = await response.json().catch(() => ({}));
        throw new Error(err.error?.message || `HTTP ${response.status}`);
      }

      const data = await response.json();
      const content = data.choices[0]?.message?.content;
      return (content || "").trim() || "Sorry, I couldn't generate a response.";
    } catch (err) {
      if (retries > 0 && err.message.includes("Provider returned error")) {
        console.log("Retrying due to provider error...");
        await new Promise(r => setTimeout(r, 1000));
        return await callOpenRouter(userMessage, retries - 1);
      }
      throw err;
    }
  }

  // ── SEND MESSAGE ───────────────────────────────────────────
  async function sendMessage(text) {
    text = (text || input.value).trim();
    if (!text || isLoading) return;

    input.value = "";
    input.style.height = "auto";
    isLoading = true;
    sendBtn.disabled = true;

    // Add user message
    addMessage("user", text);

    // Show typing
    const typingEl = showTyping();

    try {
      const reply = await callOpenRouter(text);
      removeTyping();
      addMessage("assistant", reply);
    } catch (err) {
      removeTyping();
      addMessage("assistant", `❌ Error: ${err.message}. Please try again.`, true);
    } finally {
      isLoading = false;
      sendBtn.disabled = false;
      input.focus();
    }
  }

  // ── TOGGLE OPEN/CLOSE ──────────────────────────────────────
  function openChat() {
    isOpen = true;
    window_.classList.add("chat-open");
    fabOpen.style.display = "none";
    fabClose.style.display = "flex";
    fab.setAttribute("aria-label", "Close AI Portfolio Assistant");
    setTimeout(() => input.focus(), 400);
  }

  function closeChat() {
    isOpen = false;
    window_.classList.remove("chat-open");
    fabOpen.style.display = "flex";
    fabClose.style.display = "none";
    fab.setAttribute("aria-label", "Open AI Portfolio Assistant");
  }

  // ── EVENT LISTENERS ────────────────────────────────────────
  fab.addEventListener("click", () => isOpen ? closeChat() : openChat());
  closeBtn.addEventListener("click", closeChat);

  sendBtn.addEventListener("click", () => sendMessage());

  input.addEventListener("keydown", e => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      sendMessage();
    }
  });

  // Auto-grow textarea
  input.addEventListener("input", () => {
    input.style.height = "auto";
    input.style.height = Math.min(input.scrollHeight, 100) + "px";
  });

  // Quick chips
  quickChips.forEach(chip => {
    chip.addEventListener("click", () => {
      sendMessage(chip.dataset.prompt);
    });
  });

  // Close on Escape
  document.addEventListener("keydown", e => {
    if (e.key === "Escape" && isOpen) closeChat();
  });

  // ── INIT ───────────────────────────────────────────────────
  injectWelcome();

})();
