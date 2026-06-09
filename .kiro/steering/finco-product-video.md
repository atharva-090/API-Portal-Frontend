---
inclusion: manual
---

# FINCO Product Launch Video — Project Brief

## What This Is

A product launch video for FINCO, an API Portal with vendor management and an n8n-style visual orchestration canvas. The video should showcase the product's core value: managing vendors and visually orchestrating API flows.

## Skills to Use

All video production uses the skills in `.agents/skills/`:

- **`website-to-hyperframes`** — Follow the 7-step workflow (capture → design → script → storyboard → VO → build → validate). Since FINCO is a local app (not a public URL), skip the website capture step and instead work directly from the codebase and running app screenshots.
- **`hyperframes`** — Core composition authoring. Every rule in SKILL.md is non-negotiable. Read `house-style.md` and `visual-styles.md` before writing any HTML.
- **`gsap`** — Animation engine. Use timeline position parameter, stagger, and easing variety.
- **`hyperframes-cli`** — Scaffold with `npx hyperframes init`, lint before preview, render for final output.
- **`hyperframes-registry`** — Check for reusable blocks/components before building from scratch.

## Product Identity

- **Brand:** FINCO
- **Primary color:** Deep blue (#1e3a5f) with teal/cyan accents
- **Aesthetic:** Enterprise SaaS — clean, professional, Stripe Dashboard / Postman vibes
- **Dark sidebar, light content area** — this contrast is a signature visual element

## Key Screens to Feature

1. **Dashboard** — summary stats, vendor count, API count, status breakdown
2. **Vendor Management** — data grid with search, filter, color-coded status badges (Green=Active, Red=Inactive, Yellow=Onboarding, Gray=Blacklisted)
3. **Vendor Form** — multi-section form showing the depth of vendor master data
4. **API Management** — vendor cards grid, the entry point to API orchestration
5. **API Canvas** — the hero feature. Full-page React Flow editor with:
   - Webhook trigger node (green)
   - HTTP Request nodes (blue)
   - Respond to Webhook node (red/orange)
   - Data Mapper/Transform node (purple)
   - Node config panels sliding in from the right
   - Simulation running with green/red node status glow
   - Execution log panel at the bottom

## Suggested Visual Style

Given FINCO's enterprise SaaS identity, consider these from `visual-styles.md`:

- **Swiss Pulse** — clinical, precise, grid-locked. Perfect for the data/API angle. Black/white + electric blue accent maps well to FINCO's deep blue.
- **Velvet Standard** — premium, timeless. Good if positioning FINCO as enterprise-grade. Slow, deliberate reveals.
- **Shadow Cut** — dark, cinematic. Could work for a dramatic reveal of the canvas feature.

A hybrid approach works too — Swiss Pulse for data screens, transitioning to something more dramatic when the canvas is revealed.

## Video Concepts

### Option A: Feature Tour (30-45s)
Hook with the canvas in action → pull back to show the full platform → walk through vendor management → API management → canvas deep dive → CTA

### Option B: Problem → Solution (25-35s)
"Managing vendor APIs is chaos" → show the pain → FINCO enters → clean dashboard → organized vendors → visual canvas orchestration → "This is FINCO"

### Option C: Canvas Hero (15-25s)
Short, punchy. Focus entirely on the canvas — the visual orchestration is the wow factor. Webhook → HTTP Request → Transform → Respond, all animated with simulation running.

## Narration Tone

- Confident but not corporate-stuffy
- Technical enough to resonate with developers and API teams
- Short sentences, contractions, natural speech
- Reference real features: "vendor onboarding", "API orchestration", "simulated responses", "visual flow editor"

## Adapted Workflow (No Website Capture)

Since FINCO is a local app, the 7-step workflow adapts:

1. **Capture** → Take screenshots of the running app, or describe screens from the codebase. Build a site summary from the steering guide and component code.
2. **DESIGN.md** → Write using FINCO's brand colors, fonts (likely Inter/system), and component patterns from the actual UI.
3. **SCRIPT.md** → Write narration following step-3-script.md rules. 2.5 words/sec pacing.
4. **STORYBOARD.md** → Per-beat creative direction following step-4-storyboard.md. Use app screenshots as assets.
5. **VO + Timing** → Generate TTS, transcribe, map to beats.
6. **Build** → Author compositions following the hyperframes skill rules.
7. **Validate** → Lint, validate, preview, render.
