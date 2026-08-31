# NEXUS — Bob Rules

These rules apply to every IBM Bob session on the NEXUS Mission Intelligence platform.
Bob must read this file at the start of every conversation before making any code changes.

---

## 1. Project Identity

- **Name:** NEXUS — Space Mission Intelligence Platform
- **Challenge:** IBM AI Builders Challenge — August 2026
- **Theme:** **Advance Space Exploration with AI**
- **Core Mission:** Transform space exploration from data-heavy to insight-driven systems. Synthesize telemetry, real-time space weather (NOAA SWPC), near-Earth object tracking (NASA NeoWs / JPL Sentry), and autonomous discovery agents into operational intelligence.
- **Primary AI Pairing Tool:** **IBM Bob**
- **Foundation AI Models:** **IBM Granite 3 / 4** (`ibm/granite-4-h-small` on `eu-de`, `ibm/granite-3-8b-instruct` on `us-south`) via IBM watsonx.ai.

---

## 2. Tech Stack & Architecture

| Layer | Technology | Responsibilities |
|---|---|---|
| **Framework** | Next.js 16 (App Router), React 19, TypeScript | Server Components, dynamic streaming, Route Handlers |
| **Styling & Design System** | Tailwind CSS v4, Vanilla CSS tokens | Custom space aesthetic, nebula gradients, glassmorphism, HUD metrics |
| **Animation & Interaction** | Framer Motion, HTML5 Canvas, SVG | 3D perspective cards, orbital rings, particle physics canvas, real-time sparklines |
| **AI Integration** | IBM Granite via watsonx.ai REST APIs | Domain-grounded briefings, tactical Q&A, and flight simulation evaluations |
| **Real-time Data Feeds** | NASA NeoWs, NASA DONKI, NOAA SWPC (RTSW/Planetary-K) | Live telemetry, space weather alerts, close approach vectors |
| **State & Persistence** | React Context (`MissionConfigContext`), LocalStorage | 1-click mode switching (Demo Simulation vs Live Flight Ops), zero-setup fallback |
| **Icons & Assets** | Lucide React | Tactical HUD and aerospace icons |

---

## 3. High-Standard Engineering Principles

### Execution Modes
NEXUS features two synchronized operational modes:
1. **Live Flight Ops**:
   - Calls live **IBM Granite** on IBM watsonx.ai for mission briefings, conversational assistant, and simulation feedback.
   - Fetches live **NOAA SWPC** space weather and **NASA NeoWs** planetary defense feeds.
   - Automatically utilizes credentials declared in `.env.local`.
2. **Demo Simulation**:
   - Zero-dependency, offline-safe execution mode with pre-calibrated space data and deterministic AI synthesis.
   - Never breaks during hackathon judging presentations or network partition events.
   - Toggleable directly via the status header pill in 1 click.

### Safety & Grounding Rules
- **No Hallucinated Space Data**: AI mission briefings must strictly ground recommendations in physical parameters (Planetary Kp, Solar Wind Speed, Bz component, particle flux).
- **Graceful Fallbacks**: If external APIs experience rate-limits or outages, server routes must seamlessly degrade to high-fidelity cached or deterministic data without crashing the UI.
- **Strict TypeScript**: No loose `any` types; all API contracts must have defined interfaces.
- **Aesthetic Excellence**: Mission control HUD styling must remain clean, legible, and dark-mode native with aerospace typography and high visual hierarchy.

---

## 4. Directory Structure

```
mainappibm/
├── .bob/                       # IBM Bob configurations and workflow rules
│   ├── rules.md                # Primary Bob rules
│   ├── rules-agent/AGENTS.md   # Coding agent guidelines
│   ├── rules-plan/AGENTS.md    # Planning phase guidelines
│   └── rules-ask/AGENTS.md     # Q&A guidelines
├── src/
│   ├── app/
│   │   ├── api/                # Next.js Server Route Handlers
│   │   │   ├── briefing/       # IBM Granite space weather briefing synthesis
│   │   │   ├── chat/           # IBM Granite mission operations assistant
│   │   │   ├── evaluate/       # IBM Granite flight simulator evaluator
│   │   │   ├── neo/            # NASA NeoWs close approach feed
│   │   │   └── space-weather/  # NOAA SWPC real-time space weather
│   │   ├── dashboard/          # Real-time space weather & NEO HUD
│   │   ├── telemetry/          # Subsystem telemetry & z-score anomaly detector
│   │   ├── asteroids/          # Orbital viewer & planetary defense risk center
│   │   ├── operations/         # Mission window advisor & AI mission console
│   │   ├── discovery/          # Multi-agent deep space observatory
│   │   └── classroom/          # Tactical scenario flight simulator
│   ├── components/
│   │   ├── layout/             # Sidebar, StatusBar, SettingsPanel, Providers
│   │   └── ui/                 # Card, Badge, HUD elements
│   ├── context/                # MissionConfigContext (Demo/Live toggle)
│   └── lib/                    # Watsonx (Granite), NASA, and NOAA clients
```
