# Implementation Summary: Indian Legal Compliance & Privacy Audit

## Files Changed
1. index.html — chatbot privacy notice (persistent), grievance label fix, consent reopen link, address placeholder removed
2. script.js — cookie consent reopen/withdraw, chatbot notice trigger
3. netlify/functions/chat.js — dual (IP + session) instance-local rate limiting, input hardening
4. privacy.html — full rewrite, corrected DPDP schedule (G.S.R. 843(E), 846(E), corrigendum 892(E))
5. terms.html — corrected commencement note
6. about.html, contact.html — footer/grievance updates
7. refund.html — DELETED (all 6 references verified and updated first)
8. sitemap.xml — updated
9. style.css — .chat-privacy-notice styles (persistent, mobile-safe)
10. netlify.toml — NOT modified (existing CSP verified sufficient; no conflicts found)

## DPDP Commencement Schedule (corrected)
Per G.S.R. 843(E) and G.S.R. 846(E), dated 13 November 2025, as corrected by corrigendum G.S.R. 892(E):

| Date | Provisions |
|------|-----------|
| 13 November 2025 | Section 2, Sections 18–26 (Data Protection Board of India, established under Section 18), Section 35, Sections 38–43, Section 1(2), Sections 44(1) and 44(3) |
| 13 November 2026 | Section 6(9), Section 27(1)(d), Rule 4 (DPDP Rules, 2025) |
| 13 May 2027 | Remaining provisions in clause (c) of G.S.R. 843(E) — including consent, notice, and data-principal rights (Sections 11–14) — and Rules 3, 5–16, 22 and 23 |

Grievance/Privacy contact labelled "Privacy & Grievance Contact" — no statutory
Grievance Officer or DPO appointment claimed. Wording used: "preparing for
DPDP Act compliance".

## Rate Limiting — Accurate Description
Both IP-based and session-based limits in chat.js are IN-MEMORY and
INSTANCE-LOCAL. They:
- reset on every deploy / cold start
- do not persist across Netlify Function instances
- can be bypassed by clearing localStorage (session ID) or rotating IPs

They are BEST-EFFORT backstops only, NOT reliable distributed rate limiting.
The pre-existing IP-based protection is preserved. Hardening would require an
external store (e.g. Redis) — noted as an unresolved risk, not implemented.

## Prompt-Injection Protections — Accurate Description
- HTML escaping is applied for XSS-safety in downstream rendering, but is NOT
  prompt-injection prevention.
- Actual layered measures: strict length limit (500 chars), input validation,
  system prompt separated from user content as distinct messages, suspicious
  pattern detection logged (not blocking), temperature/tokens capped.
- No claim of complete prevention is made anywhere.

## Chatbot Privacy Notice
Persistent, compact notice beside the chat input area (does not disappear):
"Messages go via this site's backend (Netlify Function) to OpenRouter and are
processed by the AI model (meta-llama/llama-3.1-8b-instruct). This site does
not store your conversations, but OpenRouter and the model provider may process
and retain data under their own policies. Do not share passwords, financial
details, or other sensitive personal information. Privacy Policy"
Storage by THIS application vs processing/retention by third parties is
distinguished. No invented provider retention/training claims.

## Address Placeholders
All "[Your Full Address, City, State, PIN, India]" placeholders removed.
Only genuine public information used: "Delhi, India" plus the owner's real
email/phone already published on the site. No address invented.

## Icons8 Licensing (verified, not assumed)
Assets used: microsoft-excel-2019--v1.png, sql.png, power-bi.png from
img.icons8.com. Icons8 free licence requires visible attribution when the
free tier is used without a paid plan. Verification needed against the exact
plan the site owner has. Attribution line "Tool icons by Icons8" is now in
the footer; if the owner has a paid Icons8 licence, it can be removed.

## Actual Third-Party Data Flows
| Provider | Purpose | Data | Notes |
|----------|---------|------|-------|
| Formspree | contact form delivery | name, email, subject, message, consent flags | via POST; retention per Formspree policy |
| OpenRouter (via Netlify Function) | AI chat | message + fixed system prompt; conversation history kept in browser memory only | app stores nothing; provider retention not verified |
| Netlify | hosting, functions, logs | IP, headers, request logs | retention per Netlify policy |
| Google Fonts | fonts | IP, UA, referrer | loaded via <link> |
| jsdelivr / icons8 | icons | IP, referrer | image loads only |

Analytics: NONE active. GA entries in consent UI are placeholders for a future
integration; no analytics script exists in the codebase. Consent descriptions
match this reality.

## Test Results
- htmlhint (5 HTML files): 0 errors
- node --check on script.js and chat.js: pass
- Rate-limit logic simulation: session 5/5min enforced (12 reqs → 5 allowed, 7 blocked)
- HTML escaping verified against XSS payload
- Browser tests: see final report (Playwright run)

## Unresolved Risks
1. Rate limiting is instance-local/best-effort (see above) — acceptable for a portfolio, not for high-abuse targets
2. OpenRouter retention/training policy not verified — disclosed as "per their policies"
3. Icons8 attribution requirement depends on owner's plan — attribution added, removable if paid plan exists
4. Netlify log retention outside our control
5. Session ID in localStorage is client-controlled (documented bypass vector)
6. DPDP Rules 2025 text cited by number only; final consolidated rules text should be re-verified at 13 May 2027 commencement
