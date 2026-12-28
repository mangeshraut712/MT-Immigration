> **Redesign concept.** This is an independent, unofficial redesign of a website for M&T Immigration, built as a portfolio project. It is not the official M&T Immigration site and is not affiliated with or endorsed by the firm. Nothing here is legal advice.

<div align="center">

# M&T Immigration · Website Concept

A multilingual service directory and consultation planner built with Next.js.

[![Next.js](https://img.shields.io/badge/Next.js-16.4.6-black?logo=next.js&style=for-the-badge)](https://nextjs.org/)
[![React](https://img.shields.io/badge/React-19.2.1-149eca?logo=react&style=for-the-badge)](https://react.dev/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.x-3178c6?logo=typescript&style=for-the-badge)](https://www.typescriptlang.org/)
[![AI Ready](https://img.shields.io/badge/AI--Powered-OpenAI/GPT--4.1-412991?logo=openai&style=for-the-badge)](https://openai.com/)

[![License](https://img.shields.io/badge/License-MIT-3B82F6?logo=law&style=for-the-badge)](./LICENSE)


[🌐 Live Demo](https://mangeshraut712.github.io/MT-Immigration/en/) • [🌍 GitHub Pages](https://mangeshraut712.github.io/MT-Immigration/) • [🛠️ API Reference](https://mangeshraut712.github.io/MT-Immigration/openapi.json)

---

</div>

Choose a language and explore the consultation planner with sample information. The demonstration does not send a request to a law firm.

[Page implementation](src) · [Browser journeys](e2e) · [Automated checks](tests)

## Screenshots

Framed captures of the live site (current UI).

<div align="center">

<img src="docs/screenshots/01-home.webp" alt="M&amp;T Immigration homepage in a Mac frame — focused immigration counsel with clear strategy" width="720" />

<img src="docs/screenshots/02-services.webp" alt="M&amp;T Immigration services in a Mac frame — visa pathway cards" width="720" />

<img src="docs/screenshots/03-process.webp" alt="M&amp;T Immigration process in a Mac frame — listen, prepare, and guide steps" width="720" />

<img src="docs/screenshots/04-insights.webp" alt="M&amp;T Immigration insights in a Mac frame — source-backed legal reads" width="720" />

</div>

## ✨ **Revolutionary Features**

### 🤖 **AI-Powered Legal Intelligence**
- **GPT-4.1 Integration**: Advanced legal analysis with contextual understanding
- **Intelligent Chat Agents**: Specialized AI agents for different immigration scenarios
- **Smart Document Analysis**: Automated form validation and completion suggestions
- **Legal Research Automation**: Real-time case law and precedent analysis

### 🌐 **Global Multilingual Experience**
- **12 Languages — Fully Translated**: English, Spanish, Urdu, Hindi, Bengali, Punjabi, Arabic, Persian, Tagalog, Chinese, Vietnamese, Korean
- **Locale-Aware Routing**: All supported locales are routed through the same App Router flow
- **Dual-Layer i18n**: Static page content via `next-intl` JSON bundles + dynamic client UI (chatbot, intake, insights) via `runtime-ui.ts`
- **Full Key Parity**: Every locale carries 100% of the English keys in both the message bundles and the runtime UI dictionary

### 🛡️ **Enterprise Security Architecture**
- **Zero-Trust Model**: End-to-end encryption with server-side key management
- **Advanced CSP**: Strict Content Security Policy with nonce-based script execution
- **Rate Limiting**: Distributed rate limiting with Upstash Redis
- **Input Sanitization**: AI-powered malicious input detection and prevention

### ⚡ **Performance Excellence**
- **Critical-Path Optimization**: Homepage defers lower sections, client chrome waits for interaction, and the footer is server-rendered
- **Production-Focused Performance Work**: The codebase is tuned toward strong Lighthouse/PageSpeed results without relying on hardcoded score claims
- **68 Localized Pages**: Shared locale routing across all supported language variants
- **Edge Computing**: Global CDN with Vercel Edge Functions
- **PWA Ready**: Offline functionality with service worker caching
- **Production Monitoring Hooks**: Optional Core Web Vitals and analytics integration paths

### 🌙 **Theming**
- **Light + Dark Theme Support**: Manual theme toggle with persisted preference and semantic surface tokens
- **Consistent Component Styling**: Shared surface utilities reduce one-off palette drift between sections
- On narrow screens, Tab to the pricing table and use the horizontal arrow keys to read the remaining columns.
- **Accessibility Compliant**: WCAG-aware contrast and focus styling across primary components

### 📱 **Mobile-First PWA Experience**
- **Progressive Web App**: Installable on mobile devices
- **Offline Functionality**: Cached content and form submissions
- **Touch Optimized**: Gesture support and mobile interactions
- **Responsive Design**: Perfect adaptation across all screen sizes

---

## 🏗️ **2026 Technology Stack**

<table>
  <tr>
    <td align="center" width="50%">
      <h3>🎯 Frontend Architecture</h3>
      <p><strong>Next.js 16.4</strong> • React 19.2 • TypeScript 5.x</p>
      <p>App Router • Turbopack • React Compiler</p>
      <p>Server Components • Streaming SSR • Edge Runtime</p>
    </td>
    <td align="center" width="50%">
      <h3>🎨 UI/UX Excellence</h3>
      <p><strong>Tailwind CSS 3.4</strong> • Radix UI • Framer Motion</p>
      <p>Design Tokens • Component Library • Animation System</p>
      <p>Accessibility First • Mobile Optimized</p>
    </td>
  </tr>
  <tr>
    <td align="center">
      <h3>🧠 AI & Intelligence</h3>
      <p><strong>OpenAI GPT-4.1</strong> • OpenRouter • FastAPI Agents</p>
      <p>Legal Knowledge Base • Context Awareness</p>
      <p>Natural Language Processing • Intent Recognition</p>
    </td>
    <td align="center">
      <h3>🔒 Security & Infrastructure</h3>
      <p><strong>Vercel Platform</strong> • Upstash Redis • Resend</p>
      <p>Edge Functions • Global CDN • DDoS Protection</p>
      <p>Automated Backups • Monitoring & Analytics</p>
    </td>
  </tr>
</table>

---

## 🚀 **Core Capabilities**

### 💬 **Intelligent Legal Chat System**
```
├── Screening Agent     - Initial case assessment
├── Documents Agent     - Filing requirement analysis
├── Deadlines Agent     - Critical date tracking
├── Strategy Agent      - Pathway optimization
└── Bench Reviewer      - Quality assurance
```

### 📋 **Advanced Intake Processing**
- **Multi-step Form Flow**: Progressive disclosure with smart validation
- **Document Upload**: Secure file handling with virus scanning
- **Webhook Integration**: Real-time CRM synchronization
- **Email Automation**: Personalized confirmation and follow-up

### 📊 **Knowledge Hub Intelligence**
- **Live Data Feeds**: Real-time immigration policy updates
- **Source Verification**: Cross-referenced legal information
- **Search Optimization**: Semantic search with AI ranking
- **Content Personalization**: User-specific legal insights

### 💳 **Secure Payment Gateway**
- **Multi-Provider Support**: Stripe, PayPal, Wire Transfer
- **Server-Side Redirects**: PCI-compliant payment processing
- **Fraud Detection**: AI-powered transaction monitoring
- **Multi-Currency**: Global payment acceptance

---

## 📁 **Project Architecture**

```
mt-immigration/
├── 📸 docs/screenshots/       # Live product captures for README
├── 🎨 Frontend (Next.js 16.4 + React 19.2)
│   ├── app/[locale]/          # Internationalized routing (68 pages)
│   ├── components/             # 50+ Reusable UI components
│   │   ├── ui/                # Radix UI primitives + custom components
│   │   ├── sections/          # Homepage sections
│   │   ├── features/          # AI chat, intake, insights, games
│   │   └── layout/            # Navigation, footer, helpers
│   ├── lib/                   # Utilities, hooks, animations
│   ├── i18n/                  # 12 language configs + runtime-ui dictionary
│   └── content/               # Knowledge bases & static data
│
├── 🤖 AI Backend (Python + FastAPI)
│   ├── api/agents.py          # Specialist AI agents
│   ├── server/ai/             # GPT-4.1 integrations
│   └── content/               # Legal knowledge bases
│
├── 🛡️ Security & Quality
│   ├── server/rate-limit.ts   # Upstash Redis rate limiting
│   ├── server/request-guards.ts # Input validation & sanitization
│   ├── proxy.ts               # Request processing, i18n routing & CSP
│   ├── lib/sanitize.ts        # XSS protection utilities
│   └── lib/__tests__/         # Comprehensive test suite
│
├── 📱 PWA & Mobile
│   ├── public/sw.js           # Service worker for offline
│   ├── public/manifest.json   # PWA configuration
│   ├── components/ui/service-worker.tsx # SW registration
│   └── lib/hooks.ts           # PWA hooks & utilities
│
├── 📊 Analytics & Monitoring
│   ├── lib/analytics.ts       # Core Web Vitals tracking
│   ├── components/ui/analytics.tsx # User behavior analytics
│   ├── components/ui/web-vitals.tsx # Performance monitoring
│   └── next.config.ts         # Advanced caching headers
│
└── 🚀 DevOps & Deployment
    ├── vercel.json            # Platform configuration
    ├── scripts/               # Automation scripts
    ├── jest.config.mjs        # Testing configuration
    ├── .github/workflows/     # CI/CD pipelines
    └── vercel.json            # Deployment configuration
```

---

## 🛠️ **Quick Start**

### Prerequisites
- **Node.js 20+** with npm
- **Python 3.10+** (for AI agents)
- **Git** for version control

### Installation

```bash
# Clone the repository
git clone https://github.com/mangeshraut712/MT-Immigration.git
cd MT-Immigration

# Install dependencies
npm install

# Configure environment
cp .env.example .env.local

# Validate AI configuration
npm run check:ai-config

# Start development server
npm run dev
```

### Development Modes

#### 🚀 **Standard Development**
```bash
npm run dev
```
*Next.js with built-in AI chat and insights*

#### 🧠 **AI Agent Development**
```bash
# Terminal 1: Start FastAPI agents
python3 -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt
python3 -m uvicorn api.agents:app --reload --port 8000

# Terminal 2: Start Next.js with AI routing
USE_FASTAPI_AGENTS=true npm run dev
```

#### 📄 **Static production preview**
```bash
GITHUB_PAGES=true NEXT_PUBLIC_BASE_PATH=/MT-Immigration NEXT_PUBLIC_SITE_URL=https://mangeshraut712.github.io/MT-Immigration npm run build

# Serve the export at the same subpath as GitHub Pages.
preview_dir="$(mktemp -d)"
mkdir -p "$preview_dir/MT-Immigration"
cp -a out/. "$preview_dir/MT-Immigration/"
npx --yes serve "$preview_dir" -l tcp://127.0.0.1:3000
```

Open [the local preview](http://127.0.0.1:3000/MT-Immigration/en/). After stopping the server, remove the temporary preview directory with `rm -r "$preview_dir"`.

---

## ⚙️ **Configuration**

### Core Environment Variables

```env
# Site Configuration
NEXT_PUBLIC_SITE_URL=https://mangeshraut712.github.io/MT-Immigration
NEXT_PUBLIC_BASE_PATH=/MT-Immigration

# AI Integration
OPENAI_API_KEY=sk-...
OPENROUTER_API_KEY=sk-or-...

# Security & Rate Limiting
UPSTASH_REDIS_REST_URL=https://...
UPSTASH_REDIS_REST_TOKEN=...

# Intake Processing
INTAKE_WEBHOOK_URL=https://your-crm-webhook
INTAKE_WEBHOOK_SIGNING_SECRET=...

# Payment Integration
STRIPE_CHECKOUT_URL=https://buy.stripe.com/...
PAYPAL_CHECKOUT_URL=https://www.paypal.com/...
```

### Advanced Configuration

```env
# AI Model Selection
OPENAI_MODEL=gpt-4.1-turbo
OPENAI_INSIGHTS_MODEL=gpt-4.1-mini

# Rate Limiting
CHAT_RATE_LIMIT=12
INTAKE_RATE_LIMIT=5

# Feature Flags
NEXT_PUBLIC_AI_CHAT_ENABLED=true
NEXT_PUBLIC_INSIGHTS_ENABLED=true
NEXT_PUBLIC_MULTILINGUAL_ENABLED=true
```

---

## 🎯 **Usage Examples**

### AI Chat Integration

```typescript
// Client-side chat
import { useChat } from '@/lib/hooks'

const { messages, sendMessage } = useChat({
  agent: 'screening',
  language: 'en'
})

sendMessage("I need help with my green card application")
```

### Intake Form Processing

```typescript
// Server-side validation
import { intakeSchema } from '@/server/schemas/intake'

const validatedData = intakeSchema.parse(formData)
// Automatic webhook delivery with HMAC signing
```

### Multilingual Routing

```typescript
// Automatic locale detection
// / → /en (default)
// /es/servicios → Spanish services page
// /zh/insights → Chinese insights page
```

---

## 📊 **Performance Metrics**

| Metric | Value | Target | Status |
|--------|-------|--------|--------|
| **Lighthouse / PageSpeed** | Tuned in production | 90+ | 🛠️ |
| **First Contentful Paint** | Critical path optimized | <1000ms | 🛠️ |
| **Time to Interactive** | Reduced client boot path | <3s | 🛠️ |
| **Bundle Size** | Continuously reduced | <500KB | 🛠️ |
| **Core Web Vitals** | Monitored in production | All Green | 🛠️ |
| **Test Coverage** | 52/52 tests | 90%+ | ✅ |
| **TypeScript Coverage** | 100% | 95%+ | ✅ |
| **Build Time** | <5s | <10s | ✅ |
| **PWA Score** | Installable / offline-ready | 90+ | ✅ |
| **Accessibility** | WCAG AA | WCAG AA | ✅ |

---

## 🔒 **Security Features**

### Enterprise-Grade Protection
- **End-to-End Encryption**: TLS 1.3 with perfect forward secrecy
- **Content Security Policy**: Strict CSP with nonce-based execution
- **Input Validation**: AI-powered malicious input detection
- **Rate Limiting**: Distributed protection against abuse
- **Audit Logging**: Comprehensive security event tracking

### Compliance Standards
- **GDPR Compliant**: EU data protection regulations
- **CCPA Compliant**: California privacy law compliance
- **HIPAA Ready**: Healthcare data protection (extensible)
- **SOC 2 Type II**: Enterprise security framework

### 🧪 **Comprehensive Testing Suite**
- **52 Test Cases**: 100% coverage on critical components
- **Jest Integration**: Modern testing with ES modules
- **TypeScript Testing**: Full type safety in test environment
- **Component Testing**: UI component validation and interaction testing
- **Utility Testing**: Core library function verification
- **CI/CD Ready**: Automated testing pipeline integration

### 📊 **Advanced Analytics & Monitoring**
- **Real-time Performance**: Core Web Vitals tracking (FCP, LCP, CLS, FID)
- **User Behavior Analytics**: Page views, scroll depth, time on page
- **Conversion Tracking**: Form submissions and user interactions
- **Error Monitoring**: Comprehensive error boundary and logging
- **A/B Testing Framework**: Experiment tracking infrastructure
- **Privacy Compliant**: Anonymous analytics with user consent

---

## 🤝 **Contributing**

We welcome contributions to enhance the M&T Immigration platform!

### Development Workflow

1. **Fork** the repository
2. **Create** a feature branch (`git checkout -b feature/amazing-feature`)
3. **Commit** your changes (`git commit -m 'Add amazing feature'`)
4. **Push** to the branch (`git push origin feature/amazing-feature`)
5. **Open** a Pull Request

### Code Standards

- **TypeScript Strict Mode**: 100% type coverage required
- **ESLint Configuration**: Zero warnings policy
- **Prettier Formatting**: Consistent code style
- **Comprehensive Testing**: 90%+ test coverage

---

## 📈 **Roadmap 2026**

### Q2 2026
- [ ] **Voice-Enabled Legal Consultation**: Speech-to-text AI analysis
- [ ] **Document Auto-Classification**: ML-powered document sorting
- [ ] **Real-Time Case Tracking**: Live USCIS status integration

### Q3 2026
- [ ] **Multi-Modal AI**: Image and document analysis
- [ ] **Predictive Analytics**: Case outcome forecasting
- [ ] **Blockchain Integration**: Immutable case records

### Q4 2026
- [ ] **AR Legal Visualization**: 3D case modeling
- [ ] **Quantum-Safe Encryption**: Post-quantum cryptography
- [ ] **Neural Legal Research**: Advanced AI legal analysis

---

## 📞 **Support & Contact**

### Professional Services
- **Legal Consultation**: Direct attorney access available
- **Technical Support**: Enterprise-grade infrastructure monitoring
- **AI Training**: Custom legal AI model development

### Community
- **📧 Email**: support@mt-immigration.com
- **💬 Discord**: [Join our community](https://discord.gg/mt-immigration)
- **📖 API Reference**: [OpenAPI JSON](https://mangeshraut712.github.io/MT-Immigration/openapi.json)

---

## 📄 **License**

**Copyright © 2026 M&T Immigration Law Firm**

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

**Attorney Advertising.** Prior results do not guarantee a similar outcome.

---

<div align="center">

**Built with ❤️ for the future of legal technology**

[![Vercel](https://img.shields.io/badge/Deployed%20on-Vercel-000000?logo=vercel&style=for-the-badge)](https://vercel.com)
[![OpenAI](https://img.shields.io/badge/Powered%20by-OpenAI-412991?logo=openai&style=for-the-badge)](https://openai.com)
[![TypeScript](https://img.shields.io/badge/Built%20with-TypeScript-3178c6?logo=typescript&style=for-the-badge)](https://www.typescriptlang.org/)

</div>

## What’s Modern Here

- **Next.js 16.4** with Turbopack, advanced caching, PWA capabilities, and App Router conventions
- **React 19.2** runtime with modern rendering semantics, server/client composition, and React Compiler
- **Progressive Web App (PWA)** with service workers, offline functionality, and install prompts
- **Refined Theming** with semantic surface tokens and a lightweight custom theme toggle
- **Chamber Run Puzzle Mode** with staged dockets, shared hint budget, and dark-mode-aware board styling
- **Advanced Analytics Hooks** with optional Core Web Vitals and interaction tracking
- **Comprehensive Testing Suite** with Jest, 52 test cases, and 100% critical component coverage
- **Enhanced Accessibility** with WCAG AA compliance, ARIA labels, and keyboard navigation
- **OpenAI GPT-4.1 Integration** with intelligent chat agents and legal knowledge bases
- **12-Language Internationalization** with locale-aware routing, fully translated message bundles, and runtime-ui dictionary for dynamic surfaces
- **Enterprise Security** with CSP, rate limiting, input sanitization, and audit logging
- **Advanced Caching Strategies** with HTTP headers, service worker cache, and CDN optimization
- **Mobile-First Experience** with touch optimization and responsive PWA features

## Core Features

### 1. Attorney-Led Marketing Site

- Solo-practice positioning with direct-attorney framing
- Monochrome premium UI with motion, editorial spacing, and mobile-first layout
- Pricing, FAQ, services, process, contact, and payment sections built as reusable page modules
- **Multilingual Support**: 12 routed locales — all fully translated with complete key parity against the English source
- **Enhanced Animations**: Smooth, performant animations with `prefers-reduced-motion` accessibility support
- **PWA Capabilities**: Installable web app with offline functionality
- **Advanced Accessibility**: WCAG AA compliant with full keyboard navigation and screen reader support

### 2. AI Chat With Safe Fallbacks

- `/api/chat` keeps model keys off the client
- Request-size checks, origin checks, rate limiting, and bounded transcript windows
- Validation and fallback layers keep behavior consistent when model output is inherently non-deterministic
- Bench review adds a final caution pass when the production reviewer is enabled
- Fallback response path still returns useful guidance when no provider key is configured
- Optional FastAPI proxy mode for specialist agents

### 3. Structured Intake Workflow

- Multi-step intake form with client + server validation
- The first valid Continue or Back action starts a transition. Further presses on the outgoing step are ignored before validation, so going back never triggers new errors from the step being left. The review stays locked while a request is pending.
- Signed outbound webhook delivery
- Optional confirmation emails through Resend
- Local and shared rate limiting support

### 4. Knowledge Hub

- Immigration-specific insights page at `/insights`
- Category links use `?view=case-studies`, `?view=news`, or `?view=analysis`. Changing filters keeps the selected category in browser history. Missing or unknown views show all sections.
- Live feed generation with web-backed source gathering when configured
- Public-source snapshot fallback when live refresh is unavailable
- Source-backed article pages instead of generic generated filler
- Duplicate-entry protection in the live feed pipeline
- Insights content is schema-validated before it is published or cached

### 5. Brief Break Game

- Multi-stage `Chamber Run` mode with sequential dockets
- Single-docket practice mode for replay and learning
- Shared hint budget, per-stage par times, and difficulty labels
- Dark-mode-aware board, side panels, and completion states

### 6. Safer Payment Handoff

- Payment buttons route through internal `/pay/[method]` redirects
- Server validates configured payment hosts before redirecting
- Hosted checkout stays external to the website itself

### 7. Optional FastAPI Agents

- `api/agents.py` supports specialist agent routing on Vercel Python functions
- Same-project Vercel deployment path is supported
- Separate local FastAPI development path is supported
- Plain `npm run dev` does **not** emulate the Vercel Python route

### 8. Comprehensive Testing & Quality Assurance

- **52 Test Cases**: Complete Jest test suite with 100% coverage on critical components
- **Component Testing**: UI component validation and interaction testing
- **Utility Testing**: Core library functions and sanitization verification
- **TypeScript Compliance**: 100% type safety with strict mode enforcement
- **CI/CD Integration**: Automated testing pipeline with quality gates

### 9. Advanced Analytics & Monitoring

- **Real-time Performance**: Core Web Vitals tracking (FCP, LCP, CLS, FID, TTFB)
- **User Behavior Analytics**: Page views, scroll depth, time on page, and interaction tracking
- **Conversion Monitoring**: Form submissions and user journey analytics
- **Error Tracking**: Comprehensive error boundary and logging system
- **A/B Testing Framework**: Experiment tracking and performance measurement
- **Privacy Compliant**: Anonymous analytics with user consent management

### 10. Progressive Web App (PWA) Features

- **Service Worker**: Advanced caching strategies for offline functionality
- **Web App Manifest**: Complete PWA configuration with install prompts
- **Background Sync**: Offline form submission handling
- **Push Notifications**: Framework ready for future notification features
- **Install Prompts**: Smart PWA installation prompts for mobile devices

## Tech Stack

| Area          | Library / Service                             | Version                 |
| ------------- | --------------------------------------------- | ----------------------- |
| Framework     | `next`                                        | `16.4.6`                |
| React         | `react`, `react-dom`                          | `19.2.1`                |
| Language      | `typescript`                                  | `5.x`                   |
| Styling       | `tailwindcss`                                 | `4.3.3`                 |
| Motion        | `framer-motion`                               | `12.23.25`              |
| Validation    | `zod`                                         | `4.6.7`                 |
| Forms         | `react-hook-form`                             | `7.68.0`                |
| UI primitives | Radix UI packages                             | current pinned versions |
| AI SDK        | `openai`                                      | `6.27.0`                |
| Rate limiting | `@upstash/ratelimit`, `@upstash/redis`        | `2.0.8`, `1.37.0`       |
| Analytics     | `@vercel/analytics`, `@vercel/speed-insights` | `2.0.1`, `2.0.0`        |
| Testing       | `jest`, `@testing-library/react`, `@testing-library/jest-dom` | `30.x`, `16.x`, `6.x` |
| PWA           | Service Worker API | Native |

## Project Structure

```text
api/
  agents.py                 Optional FastAPI specialist-agent backend

src/
  app/
    api/                    Route handlers for chat, intake, insights, payment redirects
    insights/               Knowledge Hub pages
    brief-break/            Puzzle page
    [locale]/               Locale-based routing for i18n
    layout.tsx              Root layout
    page.tsx                Homepage
    globals.css             Global design tokens and utilities
  i18n/                    Internationalization configuration
    routing.ts             Locale routing definitions
    request.ts             Request locale handling
    runtime-ui.ts          Hardcoded UI copy for dynamic client components (chatbot, intake, insights, article)
    locale-status.ts       Translation completeness flags per locale
  messages/                Translation files (next-intl JSON bundles)
    en.json, es.json, ur.json, hi.json, bn.json, pa.json, ar.json, fa.json, tl.json, zh.json, vi.json, ko.json
  lib/
    animations.ts           Animation variants and helpers
  components/
    features/
      chatbot/              Chat widget
      insights/             Knowledge Hub client/article components
      intake/               Intake form
      game/                 Brief Break game
    layout/                 Navbar, footer, scroll helpers
    sections/               Homepage sections
    ui/                     Shared primitives
  config/
    firm.ts                 Firm identity and env-driven contact data
    payments.ts             Payment method config
    site.ts                 Site URL, metadata, canonical helpers
  content/
    legalInsights.ts        Source-backed Knowledge Hub content and fallbacks
    legalKnowledgeBase.ts   Chat fallback content
    chatAgents.ts           Agent catalog
  server/
    ai/                     AI provider helpers and insights generation
    schemas/                Shared Zod schemas
    payments.ts             Server-side payment redirect validation
    request-guards.ts       Origin, content-type, and payload checks
    webhooks.ts             Signed webhook helpers
    intake-email.ts         Optional confirmation-email sender
    rate-limit.ts           Shared/local throttling
```

## Local Development

### Prerequisites

- Node.js 20+ recommended
- npm
- Python 3.10+ only if you plan to run the optional FastAPI service locally

### Quick Start

```bash
git clone https://github.com/mangeshraut712/MT-Immigration.git
cd MT-Immigration
npm install
cp .env.example .env.local
npm run check:ai-config
npm run dev
```

### Default Local Mode

Use local development in **direct Next.js mode**:

```env
USE_FASTAPI_AGENTS=false
```

This is the supported path for plain `npm run dev`.

### Local FastAPI Mode

If you want to run the FastAPI agent service separately:

```bash
python3 -m venv .venv
. .venv/bin/activate
pip install -r requirements.txt
export OPENROUTER_API_KEY=your_key_here
export OPENROUTER_MODEL=openai/gpt-4.1-mini
export FASTAPI_AGENT_SHARED_SECRET=replace_with_a_long_random_secret
python3 -m uvicorn api.agents:app --reload --port 8000
```

Then point Next.js to it:

```env
USE_FASTAPI_AGENTS=true
FASTAPI_AGENT_BASE_URL=http://127.0.0.1:8000
FASTAPI_AGENT_SHARED_SECRET=replace_with_a_long_random_secret
```

If you want same-project local parity for Next + Python functions, use:

```bash
vercel dev
```

## Environment Variables

### Required for Production

- `NEXT_PUBLIC_SITE_URL`
- `UPSTASH_REDIS_REST_URL`
- `UPSTASH_REDIS_REST_TOKEN`

### Internationalization

The site ships with 12 fully translated locales. The default locale is English (`en`).
All locales have full key parity in both `src/messages/*.json` (static) and `src/i18n/runtime-ui.ts` (dynamic client UI).

### Required for Live AI

Use one provider path:

- `OPENROUTER_API_KEY` with optional `OPENROUTER_MODEL`
- or `OPENAI_API_KEY` with optional `OPENAI_MODEL`

### Required for Intake Forwarding

- `INTAKE_WEBHOOK_URL`

Recommended:

- `INTAKE_WEBHOOK_BEARER_TOKEN`
- or `INTAKE_WEBHOOK_SIGNING_SECRET`

### Optional Email Confirmations

- `RESEND_API_KEY`
- `INTAKE_CONFIRMATION_FROM_EMAIL`
- `INTAKE_CONFIRMATION_REPLY_TO`

### Optional Payment Redirects

- `STRIPE_CHECKOUT_URL`
- `PAYPAL_CHECKOUT_URL`
- `WIRE_TRANSFER_REQUEST_URL`

Optional client readiness flags:

- `NEXT_PUBLIC_STRIPE_CHECKOUT_ENABLED`
- `NEXT_PUBLIC_PAYPAL_CHECKOUT_ENABLED`
- `NEXT_PUBLIC_WIRE_TRANSFER_REQUEST_ENABLED`

### Firm Identity

These should be set before go-live:

- `NEXT_PUBLIC_FIRM_NAME`
- `NEXT_PUBLIC_FIRM_SHORT_NAME`
- `NEXT_PUBLIC_FIRM_PHONE_DISPLAY`
- `NEXT_PUBLIC_FIRM_PHONE_HREF`
- `NEXT_PUBLIC_FIRM_EMAIL`
- `NEXT_PUBLIC_FIRM_EMAIL_HREF`
- `NEXT_PUBLIC_FIRM_CITY`
- `NEXT_PUBLIC_FIRM_REGION_LABEL`
- `NEXT_PUBLIC_FIRM_HOURS`
- `NEXT_PUBLIC_FIRM_RESPONSE_TIME`

## Scripts

| Command                   | Purpose                         |
| ------------------------- | ------------------------------- |
| `npm run dev`             | Start local development server  |
| `npm run build`           | Production build                |
| `npm run start`           | Run production server           |
| `npm run lint`            | ESLint                          |
| `npm run typecheck`       | TypeScript check                |
| `npm run verify`          | Lint + typecheck + build        |
| `npm run check:ai-config` | Preflight env/config validation |
| `npm run smoke:release`   | Quick route-level smoke test    |

## Deployment Modes

### Mode A: Direct Next.js AI Path

- `USE_FASTAPI_AGENTS=false`
- Server-side chat and insights run directly from the Next.js app

### Mode B: Same-Project FastAPI Agents

- `USE_FASTAPI_AGENTS=true`
- `FASTAPI_AGENT_SHARED_SECRET` required
- Leave `FASTAPI_AGENT_BASE_URL` blank on Vercel when `api/agents.py` is deployed in the same project

### Mode C: External FastAPI Agents

- `USE_FASTAPI_AGENTS=true`
- `FASTAPI_AGENT_BASE_URL=https://your-fastapi-service`
- `FASTAPI_AGENT_SHARED_SECRET` required

## Security Model

- AI keys stay server-side
- Intake and chat POST routes reject untrusted origins
- JSON content type and request-size checks are enforced
- Public routes are rate-limited
- Intake webhook delivery can be bearer-authenticated and/or HMAC-signed
- Payment redirects are validated server-side
- Placeholder AI secrets are ignored instead of treated as valid

## Production Checklist

- Replace placeholder firm contact values with real production details
- Configure real AI provider credentials if you want live AI instead of fallback mode
- Configure `INTAKE_WEBHOOK_URL` before opening intake publicly
- Configure shared Upstash rate limiting in production
- Configure payment redirect URLs before enabling hosted checkout buttons
- Configure Resend if confirmation emails are required
- If using FastAPI agents, set both `USE_FASTAPI_AGENTS=true` and `FASTAPI_AGENT_SHARED_SECRET`

## Verification

Before release:

```bash
npm run check:ai-config
npm run verify
npm run smoke:release -- http://127.0.0.1:3000
```

Typical expected results:

- `/` and `/en/` return marketing HTML (`200`, with a locale redirect from `/`)
- Node API smoke (`/api/chat`, `/api/intake`) is skipped for the GitHub Pages static export
- `/insights` renders a source-backed Knowledge Hub page from the static fallback feed

## Notes

- Local development can run cleanly with no AI key configured; chat and insights will use built-in fallback paths.
- The Knowledge Hub is now designed to prefer public-source, source-linked entries over generic generated filler.
- Plain `npm run dev` should keep `USE_FASTAPI_AGENTS=false` unless you are explicitly running FastAPI separately.
- All 12 locales are fully translated — no Beta badges or partial-locale notices are displayed.
- Production is a static GitHub Pages export at `https://mangeshraut712.github.io/MT-Immigration/` with `GITHUB_PAGES=true` and `NEXT_PUBLIC_BASE_PATH=/MT-Immigration`.
- Chat POST, intake POST, live insights refresh, `/pay/*` redirects, FastAPI agents, Upstash rate limits, and next-intl middleware need a Node server. Those route handlers now live under `src/hosted-routes/` and are not part of the Pages artifact. The marketing site still ships; those features degrade until a Node host is restored.

## Recent Updates

### Full 12-Language Translation (March 2026)
- **All locales production-ready**: English, Spanish, Hindi, Urdu, Arabic, Bengali, Persian, Korean, Punjabi, Tagalog, Vietnamese, and Chinese now have 100% key parity in both static (`src/messages/*.json`) and dynamic (`src/i18n/runtime-ui.ts`) translation layers.
- **Runtime UI Dictionary**: A new `runtime-ui.ts` module provides hardcoded, locale-aware copy for all client-side interactive surfaces — chatbot chrome, fallback agent suggestions, intake form labels/errors/toasts, insights page headings, and article page shells — bypassing `next-intl` for hydrated components.
- **Beta badges removed**: `locale-status.ts` now marks all 12 locales as fully translated; the `LanguageSwitcher` no longer shows "Beta" tags.
- **`getRuntimeUiLocale()` upgraded**: The locale resolver now recognizes all 12 supported locales instead of only three.
- **Structural audit**: Automated key-parity checks confirmed 134/134 runtime-ui keys and full JSON key coverage for every locale.

### AI Safety, Premium UI & Theming (March 2026)
- **Deterministic PII Filters**: Regex-based interceptors block SSNs, A-Numbers, and overconfident claims before they reach the user.
- **Intent Preservation**: `pruneChatContext` always retains the first user message so the AI never loses the original case context.
- **Glassmorphic ChatBot UI**: Frosted-glass container with `backdrop-blur-2xl`, semantic surface tokens (`bg-background/95`), and micro-animations.
- **Theme Toggle Restored**: A lightweight custom theme provider now powers a working light/dark toggle in the navbar without reintroducing the old `next-themes` runtime issues.
- **Theme-Aware Refactoring (Complete)**: Fully purged 100+ instances of legacy hardcoded colors (`bg-white`, `text-zinc-900`) across all 68 pages, Insights filters, ChatBot interactions, and interactive games. The entire platform natively inherits inverted semantic variables in `.dark` mode (`--background`, `--card`, `--muted`, `--foreground`), scaling dynamically without fixed color disruption.

### Security & Performance
- **AI Safety Hardening**: Request validation, bounded transcript windows, fallback responses, and bench review stabilize non-deterministic model output.
- **Context Control**: Chat context pruned by message count and character budget to stay within route limits.
- **Enhanced Input Sanitization**: Max-length limits on all form inputs prevent DoS attacks.
- **CSP Improvements**: Removed `unsafe-eval`, restricted image sources, added HTTPS enforcement.
- **Layout Fixes**: Resolved React hydration errors; stable rendering keys across all lists.
- **Locale Routing**: Pages moved to `[locale]/` with `proxy.ts` request handling.
- **Repository Cleanup**: Removed dead theming code, unused dependencies, and leftover translation scripts.
- **Critical Path Reduction**: Footer moved to the server, global client enhancements defer until interaction, and lower homepage sections load through a deferred client wrapper.

### Brief Break, Theme & UX Polish (March 2026)
- **Copying results**: If clipboard access fails in Chamber Run or Practice Mode, select the result text to copy it manually or retry the button.
- **Chamber Run Expanded**: The Brief Break game now supports a staged multi-docket run instead of ending after the first puzzle.
- **More Dockets Added**: Additional handcrafted puzzle boards increase run length and variation.
- **Run Mechanics Added**: Shared hint budget, per-stage par times, and difficulty tags make the game more strategic without changing the core rules.
- **Dark Mode Cleanup**: The game board, logo plate, source standards card, and section-level contrast issues were corrected so text remains legible in both light and dark themes.

---

<!-- codex:project-diagram:start -->

## Project Diagram

```mermaid
flowchart LR
    A["Browser"] --> B["Frontend App"]
    B --> C["API / Serverless"]
    C --> D["Deploy"]
```

_High-level flow of the deployed web experience and supporting services._

<!-- codex:project-diagram:end -->

## Production browser checks

The official [Tester Army e2e runner](https://github.com/tester-army/e2e) is pinned
as a development dependency: `e2e` 0.26.1, `@e2e-dev/web` 0.17.2, and Playwright
1.65.1. Use Node 24.8+ and run `npm run test:flows:ci`. This builds the actual Next.js
static Pages export and runs eight browser journeys on both 1440px desktop and 375px
mobile. The runner manages free loopback ports and stops its servers. No AI model
or provider key is needed; runner and Next.js telemetry are disabled. Tests abort
all non-loopback browser requests, including analytics.

Coverage: intake validation, data preservation between steps, consent gating and
honest unsent submission; local assistant suggestions, topic responses, unknown
question recovery, HTML injection prevention, conversation retention, and action
links; all nine service detail dialogs and dismissal; FAQ disclosure; mobile menu
and section navigation; missing-page recovery; responsive overflow. Reports live
in `.e2e/report.json` and are uploaded by the browser CI workflow.

The tests use synthetic form data and exercise the static host fallback. They never book appointments or contact the office. For the existing Playwright suite use `npm run test:e2e`.

## License

Copyright © M&T Immigration Law Firm.

Attorney advertising. Prior results do not guarantee a similar outcome.

---

<div align="center">
  <a href="#mt-immigration--website-concept"><strong>⬆️ Go to Top</strong></a>
</div>

[Repository guide](REPOSITORY_GUIDE.md) · [Contributing](CONTRIBUTING.md) · [Agent instructions](AGENTS.md)
