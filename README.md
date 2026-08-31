# 🚀 NEXUS — Mission Intelligence Platform

> **From Data Chaos to Mission Intelligence**  
> AI-powered space operations platform transforming raw space data into actionable insights.

**IBM AI Builders Challenge — August 2026 · Advance Space Exploration with AI**

---

## Overview

NEXUS is a unified, AI-powered space mission intelligence platform that synthesizes data from NASA, NOAA, JPL, and ESA into actionable mission intelligence. It demonstrates how AI can transform space exploration from data-heavy to insight-driven systems.

### The Problem

Space operations face data overload: astronauts and mission controllers must simultaneously monitor dozens of disconnected data streams — real-time weather, satellite telemetry, NEO tracking, solar radiation, space weather — each siloed in its own system. This fragmentation creates dangerous blind spots and slows decision-making.

### The Solution

NEXUS provides six integrated AI-powered mission modules:

| Module | Description |
|---|---|
| **Mission Intelligence Dashboard** | Real-time space weather (Kp, solar wind, Bz), NEO tracking, and AI mission briefings |
| **Spacecraft Telemetry Monitor** | Live telemetry simulation with z-score anomaly detection and risk scoring |
| **Asteroid Risk Center** | Orbital visualization, Torino/Palermo risk scoring, and AI threat briefings |
| **AI Operations Center** | Mission window advisor (go/no-go), risk scorecard, and conversational AI assistant |
| **Discovery Agents Observatory** | Multi-agent autonomous scanning for exoplanets, black holes, and galaxies |
| **Mission Control Classroom** | Role-based decision simulation with historical scenarios and AI evaluation |

## Tech Stack

| Layer | Technology |
|---|---|
| Frontend | Next.js 16, React 19, TypeScript |
| Styling | Tailwind CSS v4 |
| Charts/Viz | SVG-based sparklines, orbit diagrams, sky maps |
| Animation | Framer Motion |
| AI/LLM | IBM Granite via watsonx.ai |
| Data Sources | NASA APIs, NOAA SWPC, JPL, EONET |
| State | TanStack React Query, Zustand |
| Icons | Lucide React |

## AI Integration

All AI features are powered by **IBM Granite** on **watsonx.ai**:

- **Mission Briefings** — Structured daily briefings from multi-source space data
- **Anomaly Detection** — Z-score statistical analysis with AI explanation
- **Risk Assessment** — GO/NO-GO/CONDITIONAL mission assessments
- **AI Chat Assistant** — Multi-turn conversational AI for mission queries
- **Threat Analysis** — Natural-language asteroid risk briefings
- **Decision Evaluation** — AI-powered assessment of student decisions in Classroom

## How IBM Bob Was Used

IBM Bob served as the **primary AI-assisted development environment** throughout the project:

- **Architecture Design** — Decomposed the complex challenge into 6 modular mission modules
- **Code Generation** — Built React components, API routes, and TypeScript interfaces
- **Debugging** — Resolved Tailwind CSS v4 compatibility, Next.js App Router issues
- **AI Prompt Engineering** — Designed domain-specific prompts for IBM Granite
- **Documentation** — Generated project documentation and submission materials

## Quick Start

### Prerequisites
- Node.js 18+
- npm

### Installation

```bash
cd mainappibm
npm install
```

### Setup Environment

```bash
cp .env.local.example .env.local
# Edit .env.local with your API keys (demo mode works without keys)
```

### Run Development Server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000)

### Demo Mode

Set `DEMO_MODE=true` in `.env.local` (default) to run the entire application with pre-generated demo data — no API keys needed.

## Project Structure

```
mainappibm/
├── src/
│   ├── app/
│   │   ├── page.tsx              # Landing page
│   │   ├── layout.tsx            # Root layout (sidebar + status bar)
│   │   ├── globals.css           # Space theme design system
│   │   ├── dashboard/page.tsx    # Mission Intelligence Dashboard
│   │   ├── telemetry/page.tsx    # Spacecraft Telemetry Monitor
│   │   ├── asteroids/page.tsx    # Asteroid Risk Center
│   │   ├── operations/page.tsx   # AI Operations Center
│   │   ├── discovery/page.tsx    # Discovery Agents Observatory
│   │   └── classroom/page.tsx    # Mission Control Classroom
│   └── components/
│       ├── layout/               # Sidebar, StatusBar, Providers
│       └── ui/                   # Card, Badge (shared components)
├── .env.local.example            # Environment template
├── package.json
└── README.md
```

## Data Sources

| Source | Purpose |
|---|---|
| NOAA SWPC | Kp index, solar wind, G/R/S scales |
| NASA NeoWs | Near-Earth object tracking |
| NASA DONKI | Solar flares, CMEs |
| JPL SBDB/Sentry | Asteroid orbit data, impact risk |
| EONET | Natural events |

## Challenge Alignment

NEXUS directly addresses the challenge themes:

- ✅ **AI-powered mission planning assistants** — Mission Window Advisor with go/no-go recommendations
- ✅ **Predictive spacecraft monitoring** — Real-time telemetry with anomaly detection
- ✅ **Space debris tracking** — Asteroid Risk Center with orbital visualization
- ✅ **Translating complex data into insights** — AI briefings from raw NOAA/NASA data
- ✅ **AI supporting research and discovery** — Multi-agent autonomous discovery system
- ✅ **Space education and public engagement** — Mission Control Classroom with role-based scenarios
- ✅ **Decision-support systems** — Risk scorecards and AI chat assistant

## License

MIT
