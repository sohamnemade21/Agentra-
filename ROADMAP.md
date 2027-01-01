# Agentra — Staged Product Roadmap, Integrations & Security Blueprint

A step-by-step roadmap to turn **Agentra** from a working prototype into a polished, secure, public-ready AI agent & automation platform built around four core pillars:

- **Agentic AI:** Reasoning, planning, tool calling, and autonomous multi-step execution.
- **AI Research:** Dynamic web search, live page browsing, and source-grounded answers directly from the web and LLM.
- **AI Automation:** MCP integrations, cross-tool workflows, and scheduled execution.
- **AI Governance:** Human approvals, permissions, monitoring, and execution history.

---

## Roadmap Overview

| Stage | Goal | Pillar Focus | Est. Timeline |
|---|---|---|---|
| **Stage 0** | Current Foundation (Already Built) | Core MVP | Done |
| **Stage 1** | Security, Ownership & Approval Gating | AI Governance | 1–2 weeks |
| **Stage 2** | Core UX & Live Web Research | Agentic AI + AI Research | 2 weeks |
| **Stage 3** | High-Impact Integrations & Cross-Tool Workflows | AI Automation | 2–3 weeks |
| **Stage 4** | Scheduling, Monitoring & Production Readiness | AI Automation + Governance | 2–3 weeks |
| **Stage 5** | Public Launch, Differentiators & Scale | All 4 Pillars | 1+ month |

---

## Stage 0 — Current Foundation (Already Built)

- **Authentication:** Firebase Auth + JWT `httpOnly` cookie sessions
- **Custom Agents:** Create, list, search, delete, and select agents with custom instructions, knowledge base text, and tool selection
- **AI Orchestration:** LangGraph (`chatGraph` + `agentGraph`) with MongoDB-backed checkpoint memory and Groq / Gemini models
- **MCP Tool Server:** Stdio MCP server exposing:
  - `web_search` (Tavily)
  - `send_email` & `list_emails` (Gmail)
  - `create_calendar_event` & `list_calendar_event` (Google Calendar)
  - `publish_instagram_post` (Instagram Graph API + Gemini image captioning)
- **OAuth Integrations:** Google (Gmail + Calendar) & Instagram connect/disconnect with AES-256-GCM token encryption

---

## Stage 1 — Security, Ownership & Approval Gating (AI Governance)

> Fix critical risks first so Agentra is safe to run and share with real users.

### Features & Fixes
- [ ] **Human-in-the-Loop Approval UI:** Use LangGraph `interrupt()` before consequential actions (`send_email`, `create_calendar_event`, `publish_instagram_post`). Show an interactive **Approve / Edit / Reject** card in chat before executing.
- [ ] **Per-Agent Tool Scoping:** Filter `finalTools` in `agentGraph.js` so each agent only receives the tools listed in `agent.tools`.
- [ ] **Enforce Ownership Checks:** Update `getAgentById` and `deleteAgent` in `backend/controllers/agent.controllers.js` to filter by `{ _id: agentId, userId: req.user._id }` (prevents IDOR).
- [ ] **Finish Image Composer & Preview:** Wire `selectedImage`, `imagePreview`, and `uploadToCloudinary` in chat with a removable thumbnail preview and upload spinner.

### Critical Security Checklist
- [ ] **Rotate all secrets** (Groq, Tavily, Google OAuth, Instagram App Secret, MongoDB URI, JWT, Encryption Key, MCP Auth Secret) and confirm `.env` and `serviceAccountKey.json` are never in git history.
- [ ] **Prompt-injection defense:** Require approval gating on side-effect tools and keep untrusted tool output (emails, web pages) strictly wrapped as data, never concatenated into system instructions.
- [ ] **Harden cookies in production:** Use `secure: process.env.NODE_ENV === "production"`, `httpOnly: true`, and appropriate `sameSite` settings over HTTPS.
- [ ] **Restrict SSRF on `imageUrl`:** Allow only trusted HTTPS origins (e.g., `res.cloudinary.com`) and block private/localhost IP ranges (`127.0.0.1`, `169.254.x.x`, `10.x.x.x`, etc.).
- [ ] **Strict input validation:** Validate all API payloads and MongoDB `ObjectId`s with Zod before touching the database or LLM.
- [ ] **Rate limiting & security headers:** Add `helmet` and `express-rate-limit` (stricter limits on `/api/auth/login`, `/api/chat`, and `/api/chat/agent`).

---

## Stage 2 — Core UX & Live Web Research (Agentic AI + AI Research)

> Make Agentra fast, transparent, and great for everyday research without needing RAG or a vector database.

- [ ] **Multiple Conversation Threads:** Add a sidebar with *New Chat*, conversation list, rename, delete, and search — instead of one shared `thread_id` per user/agent.
- [ ] **Streaming Responses & Live Tool Status:** Stream LLM tokens via Server-Sent Events (SSE) with inline status pills (*"Searching the web..."*, *"Checking Gmail..."*, *"Waiting for approval..."*).
- [ ] **Live Web Research & URL Browsing (`browse_url` MCP tool):** Fetch and extract clean text from webpages in real time, returning source-grounded answers with clickable citations — directly from the web and LLM.
- [ ] **Visual Workflow Preview:** Before running a multi-step task, show a clean plan (`Search` → `Draft` → `Approve & Send`).
- [ ] **One-Click Draft Mode:** Default sensitive actions to *Save as Draft* (Gmail draft, unpublished Instagram preview) while users build trust.
- [ ] **Personalization Memory:** Let users save persistent preferences (*"Always sign emails as Soham"*, *"Default meeting length: 30 min"*, *"Tone: concise and friendly"*).

---

## Stage 3 — High-Impact Integrations & Cross-Tool Workflows (AI Automation)

> Expand Agentra's MCP tools for both **professional** and **personal** productivity.

### A. Professional & Work Productivity
| Integration / Tool | What the Agent Can Do | Why Users Love It |
|---|---|---|
| **Slack / Microsoft Teams** | Summarize unread channels, draft/post updates, create reminders from messages | Cuts daily chat noise in half |
| **Notion / Confluence** | Create meeting notes, turn emails/chats into wiki pages, search company docs | Acts as an instant second brain |
| **Google Drive / Docs / Sheets** | Summarize PDFs, draft docs, append rows to expense/lead trackers, read spreadsheets | Eliminates manual copy-pasting |
| **Jira / Linear / Trello** | Turn emails or chat notes into tickets, check sprint status, update task priority | Keeps project boards updated automatically |
| **GitHub / GitLab** | Summarize PRs, list open issues, draft release notes, triage bug reports | Huge time-saver for dev teams |
| **HubSpot / Salesforce (CRM)** | Research leads via web search, log meeting notes, draft personalized follow-ups | Automates repetitive sales workflows |
| **LinkedIn** | Draft & schedule thought-leadership posts, repurpose blog posts into carousels | High demand for founders & creators |
| **Zoom / Google Meet** | Schedule meetings with auto-generated video links, fetch & summarize transcripts | Turns calls into action items immediately |
| **Calendly / Availability Finder** | Check free slots across Google Calendar before suggesting meeting times | Ends back-and-forth scheduling emails |

### B. Personal & Daily Life
| Integration / Tool | What the Agent Can Do | Why Users Love It |
|---|---|---|
| **WhatsApp / Telegram Bot** | Chat with Agentra on the go, get morning briefings, approve actions from phone | Makes the assistant genuinely accessible |
| **Google Tasks / Todoist / Apple Reminders** | Capture tasks naturally, break big goals into steps, set due dates | Zero-friction task management |
| **Expenses & Receipts (Gmail + Sheets)** | Scan inbox for invoices/receipts, extract amounts/dates, log to a monthly sheet | Saves hours every month for freelancers |
| **Travel & Itinerary Assistant** | Extract flight/hotel bookings from Gmail, add them to Calendar, check weather | Automatic trip planner |
| **YouTube / Article Summarizer** | Summarize long videos, newsletters, or web articles into 5 bullet points | Faster learning and daily digests |
| **Weather, Maps & Commute** | Real-time weather alerts, travel time checks before calendar events | Practical daily companion |
| **Personal Finance Alerts** | Track subscription renewals from Gmail, remind before auto-renewal dates | Saves users real money |
| **Smart Home / Webhooks (Zapier / n8n style)** | Trigger custom HTTP webhooks to connect any external service | Power-user extensibility |

### C. Recommended First 3 Integrations
1. **Google Drive / Sheets** (reuses existing Google OAuth)
2. **Notion** (high value for notes, docs, and knowledge)
3. **Slack or Telegram** (brings Agentra to where users already spend time)

### D. Cross-Tool Workflows (Signature Automations)
- **Morning Briefing:** *"Read my unread emails, check today's calendar, and summarize my top 3 priorities."*
- **Meeting Follow-Up:** *"Find my last meeting, draft a thank-you email to attendees, and create follow-up tasks."*
- **Content Repurposing:** *"Research a trending topic, write an Instagram caption + LinkedIn post, and ask for approval before publishing."*
- **Invoice Tracker:** *"Find all invoices in Gmail this month and add them to my Expenses Google Sheet."*
- **Smart Scheduling:** *"Check if I'm free tomorrow afternoon and create a 30-min call event."*

---

## Stage 4 — Scheduling, Monitoring & Production Readiness (AI Automation + Governance)

> Turn Agentra into a reliable, observable service ready for continuous public use.

### Automation & Governance
- [ ] **Scheduled & Triggered Automations (Cron):** Recurring prompts (e.g., daily 8 AM inbox summary) and event triggers (e.g., new email from a VIP sender).
- [ ] **Action Audit Logs / Execution History Page:** Record every tool execution (`userId`, `agentId`, `toolName`, `status`, timestamp — **never** tokens or passwords) and display a *Recent Activity* log.
- [ ] **OAuth Token Lifecycle:** Check `expiresAt`, handle revoked/expired Google & Instagram tokens cleanly with a re-connect prompt, and request **least-privilege scopes**.
- [ ] **CSRF Protection & Strict CORS:** Allow only exact production origin(s) and keep OAuth `state` bound to the user session with short expiry.
- [ ] **Data Privacy & Deletion:** Add a *"Disconnect all accounts & delete my data"* option (required for Google OAuth verification and user trust).

### Reliability & Observability
- [ ] **Error tracking:** Integrate Sentry (frontend + backend) for real-time crash alerts.
- [ ] **Structured logging:** Replace `console.log` with `pino` or `winston` (redact tokens, cookies, and API keys).
- [ ] **Retries & circuit breakers:** Handle LLM rate limits (429), Tavily timeouts, and Gmail/Calendar transient errors gracefully.
- [ ] **Per-user usage tracking & quotas:** Track token usage and tool calls per user to protect API budgets.
- [ ] **Environment templates:** Add `.env.example` files for `backend/` and `frontend/` with placeholder values only.
- [ ] **Health check endpoint:** Add `GET /api/health` checking DB and MCP server readiness.

### Deployment Stack
- **Frontend:** Vercel or Netlify
- **Backend:** Render, Railway, or Fly.io (persistent Node process for stdio MCP server)
- **Database:** MongoDB Atlas
- **Media:** Cloudinary (signed uploads or strict upload presets with size/type limits)

---

## Stage 5 — Public Launch, Differentiators & Scale

> Grow Agentra into a public product with polish, templates, and monetization.

- [ ] **Agent Templates Marketplace:** Pre-built one-click agents (*Executive Assistant*, *Social Media Manager*, *Research Analyst*, *Student Study Buddy*, *Freelancer Invoice Tracker*).
- [ ] **Voice Input & Output:** Whisper / browser speech-to-text for hands-free prompting.
- [ ] **Export & Sharing:** Export chat summaries as Markdown/PDF or share read-only conversation links.
- [ ] **Team Workspaces:** Share agents and integrations safely across a team or startup with role-based permissions.
- [ ] **OAuth Verification:** Complete Google OAuth app verification and Meta App Review for public users.
- [ ] **Monetization:** Free tier with monthly runs + Pro tier with unlimited agents, schedules, and premium integrations.
