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
  if (!btn || !menu) return;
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
  if (!els.length) return;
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
  if (!btn) return;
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
  if (!form || !success || !submitBtn) return;

  // Sanitize input to prevent XSS
  function sanitize(str) {
    const div = document.createElement("div");
    div.textContent = str;
    return div.innerHTML;
  }

  // Validate email format
  function isValidEmail(email) {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
  }

  form.addEventListener("submit", async e => {
    e.preventDefault();

    const name = document.getElementById("formName").value.trim();
    const email = document.getElementById("formEmail").value.trim();
    const subject = document.getElementById("formSubject").value.trim();
    const message = document.getElementById("formMessage").value.trim();
    const consentEmail = document.getElementById("consentEmail").checked;

    // Client-side validation
    if (!name || !email || !message) {
      return highlight(form);
    }

    if (!isValidEmail(email)) {
      alert("Please enter a valid email address.");
      return;
    }

    // Check email consent (required)
    if (!consentEmail) {
      alert("Please consent to having your email stored to respond to your inquiry.");
      return;
    }

    // Sanitize inputs before sending
    const safeName = sanitize(name);
    const safeEmail = sanitize(email);
    const safeSubject = sanitize(subject);
    const safeMessage = sanitize(message);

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
      alert("Failed to send message. Please try again or email me directly.");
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

// ─── Particle Canvas (optimized: pause when not visible, respects prefers-reduced-motion) ──────────────────────────────────
(function initParticles() {
  const container = document.getElementById("particles");
  if (!container) return;

  // Respect prefers-reduced-motion
  if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    return;
  }

  const canvas = document.createElement("canvas");
  const ctx = canvas.getContext("2d");
  container.appendChild(canvas);

  let W = container.offsetWidth;
  let H = container.offsetHeight;
  canvas.width = W;
  canvas.height = H;

  let particles = [];
  let animationFrameId = null;
  let isAnimating = true;

  const COUNT = Math.min(60, Math.floor(W / 22));
  for (let i = 0; i < COUNT; i++) particles.push(makeParticle(W, H));

  function makeParticle(width, height) {
    return {
      x: Math.random() * width,
      y: Math.random() * height,
      vx: (Math.random() - 0.5) * 0.4,
      vy: (Math.random() - 0.5) * 0.4,
      r: Math.random() * 1.5 + 0.5,
      a: Math.random() * 0.5 + 0.1,
    };
  }

  function draw() {
    if (!isAnimating) return;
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
    animationFrameId = requestAnimationFrame(draw);
  }

  draw();

  // Pause animation when container is not in viewport
  const io = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      isAnimating = entry.isIntersecting;
      if (!isAnimating && animationFrameId) {
        cancelAnimationFrame(animationFrameId);
        animationFrameId = null;
      } else if (isAnimating && !animationFrameId) {
        draw();
      }
    });
  }, { threshold: 0.1 });

  io.observe(container);

  window.addEventListener("resize", () => {
    W = container.offsetWidth;
    H = container.offsetHeight;
    canvas.width = W;
    canvas.height = H;
    // Reinitialize particles for new size
    particles = [];
    const count = Math.min(60, Math.floor(W / 22));
    for (let i = 0; i < count; i++) particles.push(makeParticle(W, H));
  }, { passive: true });
})();

// ─── Smooth scroll for all anchors ────────────────────────────
document.querySelectorAll('a[href^="#"]').forEach(a => {
  a.addEventListener("click", e => {
    const href = a.getAttribute("href");
    if (!href || href === "#") return; // bare "#" links are handled by their own JS
    const target = document.querySelector(href);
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
const profilePhoto = document.getElementById("profilePhoto");
if (profilePhoto) {
  profilePhoto.addEventListener("load", function () {
    applyGrayscaleCanvas(this);
  });
}

function applyGrayscaleCanvas(imgEl) {
  // CSS grayscale is already applied via style.css; this is a fallback
  imgEl.style.filter = "grayscale(100%) contrast(1.05) brightness(0.9)";
}

// ─── Cookie Consent ──────────────────────────────────────────────
(function initCookieConsent() {
  const banner = document.getElementById('cookieBanner');
  const modal = document.getElementById('cookieModal');
  const acceptBtn = document.getElementById('cookieAccept');
  const rejectBtn = document.getElementById('cookieReject');
  const customizeBtn = document.getElementById('cookieCustomize');
  const modalClose = document.getElementById('cookieModalClose');
  const saveBtn = document.getElementById('cookieSave');
  const analyticsCheckbox = document.getElementById('analyticsCookies');
  const marketingCheckbox = document.getElementById('marketingCookies');
  const reopenLink = document.getElementById('cookieReopenLink');

  if (!banner) return;

  // Check if consent already given
  const consent = localStorage.getItem('cookieConsent');
  if (consent) {
    applyConsent(JSON.parse(consent));
    return;
  }

  // Show banner after a short delay
  setTimeout(() => {
    banner.style.display = 'block';
  }, 2000);

  // Accept all
  acceptBtn?.addEventListener('click', () => {
    const consentData = { essential: true, analytics: true, marketing: true, timestamp: Date.now() };
    saveConsent(consentData);
  });

  // Reject all (only essential)
  rejectBtn?.addEventListener('click', () => {
    const consentData = { essential: true, analytics: false, marketing: false, timestamp: Date.now() };
    saveConsent(consentData);
  });

  // Customize
  customizeBtn?.addEventListener('click', () => {
    banner.style.display = 'none';
    modal.style.display = 'flex';
  });

  // Modal close
  modalClose?.addEventListener('click', () => {
    modal.style.display = 'none';
    banner.style.display = 'block';
  });

  // Save preferences
  saveBtn?.addEventListener('click', () => {
    const consentData = {
      essential: true,
      analytics: analyticsCheckbox?.checked || false,
      marketing: marketingCheckbox?.checked || false,
      timestamp: Date.now()
    };
    saveConsent(consentData);
    modal.style.display = 'none';
  });

  // Click outside modal to close
  modal?.addEventListener('click', e => {
    if (e.target === modal) {
      modal.style.display = 'none';
      banner.style.display = 'block';
    }
  });

  // Reopen preferences from footer link
  reopenLink?.addEventListener('click', e => {
    e.preventDefault();
    localStorage.removeItem('cookieConsent');
    banner.style.display = 'block';
    modal.style.display = 'none';
  });

  function saveConsent(data) {
    localStorage.setItem('cookieConsent', JSON.stringify(data));
    applyConsent(data);
    banner.style.display = 'none';
  }

  function applyConsent(data) {
    // Apply analytics cookies consent (placeholder - no active analytics)
    if (data.analytics) {
      enableAnalytics();
    } else {
      disableAnalytics();
    }

    // Apply marketing cookies consent (no marketing cookies used)
    if (data.marketing) {
      enableMarketing();
    } else {
      disableMarketing();
    }
  }

  function enableAnalytics() {
    // Placeholder for analytics initialization (e.g., Google Analytics)
    // No active analytics integration currently
    console.log('Analytics consent granted (no active analytics)');
  }

  function disableAnalytics() {
    console.log('Analytics consent declined');
  }

  function enableMarketing() {
    // No marketing cookies currently used
    console.log('Marketing consent granted (no marketing cookies)');
  }

  function disableMarketing() {
    console.log('Marketing consent declined');
  }
})();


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

// ─── Project card tilt effect (optimized: use passive listeners, only for visible cards) ─────────────────────────────────
(function initCardTilt() {
  const cards = document.querySelectorAll(".project-card, .cert-card");
  if (!cards.length) return;

  // Only apply tilt effect to cards that are likely to be seen (first viewport + nearby)
  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      const card = entry.target;
      if (!entry.isIntersecting) return;

      let rect = null;
      const handleMouseMove = e => {
        if (!rect) rect = card.getBoundingClientRect();
        const x = (e.clientX - rect.left) / rect.width - 0.5;
        const y = (e.clientY - rect.top) / rect.height - 0.5;
        card.style.transform = `translateY(-6px) rotateX(${-y * 5}deg) rotateY(${x * 5}deg)`;
      };

      const handleMouseLeave = () => {
        card.style.transform = "";
      };

      // Use passive listeners for better performance
      card.addEventListener("mousemove", handleMouseMove, { passive: true });
      card.addEventListener("mouseleave", handleMouseLeave);
    });
  });

  cards.forEach(card => observer.observe(card));
})();


// ─── CHATBOT ────────────────────────────────────────────────
document.addEventListener('DOMContentLoaded', () => {
  const btn = document.getElementById('chatBtn');
  const container = document.getElementById('chatContainer');
  const closeBtn = document.getElementById('chatClose');
  const messagesEl = document.getElementById('chatMessages');
  const input = document.getElementById('chatInput');
  const sendBtn = document.getElementById('chatSend');

  if (!btn || !container) return;

  let isOpen = false;
  let isLoading = false;
  let history = [];

  // Per-browser session id for backend session rate limiting (clearable by user = documented bypass)
  let sessionId = sessionStorage.getItem('chatSessionId');
  if (!sessionId) {
    sessionId = (crypto.randomUUID ? crypto.randomUUID() : 'sess-' + Date.now() + '-' + Math.random().toString(36).slice(2));
    sessionStorage.setItem('chatSessionId', sessionId);
  }

  function getTime() {
    return new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  }

  function scrollToBottom() {
    messagesEl.scrollTop = messagesEl.scrollHeight;
  }

  function addMessage(role, text) {
    const msgDiv = document.createElement('div');
    msgDiv.className = `message ${role}-message`;

    const avatar = document.createElement('div');
    avatar.className = 'message-avatar';
    avatar.textContent = role === 'user' ? 'Y' : 'AI';

    const content = document.createElement('div');
    content.className = 'message-content';
    content.textContent = text;

    msgDiv.appendChild(avatar);
    msgDiv.appendChild(content);
    messagesEl.appendChild(msgDiv);
    scrollToBottom();
    return msgDiv;
  }

  function showTyping() {
    const div = document.createElement('div');
    div.className = 'message ai-message';
    div.id = 'typingMsg';
    div.innerHTML = `
      <div class="message-avatar">AI</div>
      <div class="message-content">
        <div class="typing-indicator">
          <div class="typing-dot"></div>
          <div class="typing-dot"></div>
          <div class="typing-dot"></div>
        </div>
      </div>`;
    messagesEl.appendChild(div);
    scrollToBottom();
  }

  function removeTyping() {
    const el = document.getElementById('typingMsg');
    if (el) el.remove();
  }

  function openChat() {
    isOpen = true;
    container.classList.add('open');
    setTimeout(() => input.focus(), 300);
  }

  function closeChat() {
    isOpen = false;
    container.classList.remove('open');
  }

  async function sendMessage() {
    const text = input.value.trim();
    if (!text || isLoading) return;

    input.value = '';
    input.style.height = 'auto';
    isLoading = true;
    sendBtn.disabled = true;

    addMessage('user', text);
    history.push({ role: 'user', content: text });
    showTyping();

    try {
      const res = await fetch('/.netlify/functions/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'x-session-id': sessionId },
        body: JSON.stringify({ message: text })
      });

      const data = await res.json();

      if (res.ok && data.reply) {
        removeTyping();
        addMessage('ai', data.reply);
        history.push({ role: 'assistant', content: data.reply });
      } else {
        removeTyping();
        addMessage('ai', 'Sorry, I\'m having trouble connecting. Please try again later.');
      }
    } catch (err) {
      removeTyping();
      addMessage('ai', 'Network error. Please check your connection and try again.');
    } finally {
      isLoading = false;
      sendBtn.disabled = false;
      input.focus();
    }
  }

  btn.addEventListener('click', () => isOpen ? closeChat() : openChat());
  closeBtn.addEventListener('click', closeChat);
  sendBtn.addEventListener('click', sendMessage);
  input.addEventListener('keydown', e => {
    if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); sendMessage(); }
  });

  // Auto-grow textarea
  input.addEventListener('input', () => {
    input.style.height = 'auto';
    input.style.height = Math.min(input.scrollHeight, 100) + 'px';
  });
});
