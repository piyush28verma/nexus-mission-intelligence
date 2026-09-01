# NEXUS: Mission Intelligence Platform

Transforming space exploration from data-heavy to insight-driven systems.

Built for the **IBM AI Builders Challenge (August 2026)**  
**Selected Theme:** Advance Space Exploration with AI  
**Primary Development Tool:** IBM Bob  
**Core Foundation Model:** IBM Granite on watsonx.ai (`ibm/granite-4-h-small`, `ibm/granite-3-8b-instruct`)  

---

## 1. Problem Statement

Space operations operate in humanity's most severe and unforgiving environments. Space agencies, commercial satellite operators, and scientific research teams are inundated with fragmented, heterogeneous telemetry streams:

- **Real-Time Space Weather:** High-velocity solar wind, proton densities, coronal mass ejections (CMEs), and sudden geomagnetic storms monitored by NOAA Space Weather Prediction Center (SWPC).
- **Near-Earth Object (NEO) Dynamics:** Thousands of asteroid trajectories, close-approach vectors, and impact probabilities tracked by NASA NeoWs and JPL Sentry.
- **Spacecraft Subsystem Telemetry:** Hundreds of mission-critical sensor channels across thermal envelopes, attitude control, bus power, and deep-space communications.

Extracting operational clarity from this data deluge remains a critical bottleneck. During severe geomagnetic disturbances (such as the G5 solar event of May 2024), flight controllers have minutes to synthesize solar wind trends, anticipate orbital drag spikes, safeguard extra-vehicular astronaut activities (EVA), and prevent communications blackouts. Fragmented data leads to delayed decisions, elevated risk, and operator fatigue.

---

## 2. Solution Description

NEXUS is an AI-powered Mission Intelligence Platform designed to serve as the unified neural layer for spaceflight operations. Built with Next.js 16, TypeScript, Tailwind CSS, and IBM Granite on watsonx.ai, NEXUS ingests disparate space feeds, analyzes telemetry with statistical anomaly detection algorithms, and synthesizes operational directives in real time.

NEXUS provides six integrated mission modules:

| Module | Technical Functionality | Primary Data Sources |
|---|---|---|
| **Mission Intelligence Dashboard** | Real-time space weather monitoring (planetary K-index, solar wind velocity, proton density, interplanetary magnetic field Bz component) paired with automated AI tactical briefings. | NOAA SWPC (RTSW, Planetary-K), NASA DONKI |
| **Spacecraft Telemetry Monitor** | Sliding-window statistical z-score anomaly detection engine monitoring six spacecraft channels (External Thermal, CPU Load, Fuel Reserves, Signal Strength, Attitude Error, Power Draw) with incident logging. | Simulated flight sensors, live anomaly classification |
| **Asteroid Risk Center** | Planetary defense radar featuring an interactive 2D Keplerian orbital canvas, close-approach vector tracking, and automated Torino and Palermo Technical Scale computations. | NASA NeoWs API, JPL Small-Body Database |
| **AI Operations Center** | Multi-system risk scorecard and mission window advisor (evaluating launch, EVA, polar flight, and radio operations) backed by a contextual flight-controller AI chat console. | NOAA space weather indices, IBM Granite 3 / 4 |
| **Discovery Agents Observatory** | Autonomous multi-agent astronomical observation simulation featuring Exoplanet Transit Hunter, Black Hole Signal Agent, and Deep Sky Galaxy Surveyer with an interactive all-sky map. | Celestial coordinate catalogs, synthetic spectral feeds |
| **Mission Control Classroom** | Role-based crisis flight simulator presenting students and flight directors with historical space storms (May 2024 Gannon Storm, 2003 Halloween Storms, 1989 Hydro-Quebec Blackout) with real-time AI critique. | NOAA historical event logs, IBM Granite evaluation API |

---

## 3. How IBM Bob Was Used as the Primary Development Tool

In strict accordance with the IBM AI Builders Challenge guidelines, **IBM Bob** served as the primary development platform, architect, and pair-programmer across all phases of the software development lifecycle (SDLC).

### Architectural Planning (Bob Plan Mode)
- Structured the complete system into modular, independent subsystems: Server Route Handlers (`src/app/api/*`), domain clients (`src/lib/*`), state context (`src/context/*`), and interface components.
- Established strict, typed JSON contracts between data ingestion layers and IBM Granite prompt pipelines.
- Configured dedicated repository governance rules in `.bob/rules.md` and rule definitions in `.bob/rules-agent/`, `.bob/rules-plan/`, and `.bob/rules-ask/`.

### Code Implementation (Bob Agent Mode)
- **Next.js 16 App Router & Route Handlers:** Implemented server-side endpoints (`/api/chat`, `/api/briefing`, `/api/evaluate`, `/api/space-weather`, `/api/neo`) utilizing Node.js fetch runtimes.
- **Dynamic IAM Token Lifecycle:** Authored the IBM Cloud IAM token exchange logic in `src/lib/watsonx.ts`, incorporating automated token caching and pre-expiration refresh buffers.
- **Statistical Astrodynamics & Anomaly Detection:** Implemented real-time sliding-window z-score calculations ($z = \frac{x - \mu}{\sigma}$) in TypeScript for multi-channel spacecraft telemetry analysis.
- **Keplerian Orbital Projection:** Built the SVG-based 2D orbital canvas in `src/app/asteroids/page.tsx`, translating semi-major axes ($a$), eccentricities ($e$), and orbital periods ($T$) into normalized astronomical projections.

### Prompt Engineering & Granite Optimization (Bob Ask Mode)
- Designed domain-specific, zero-hallucination system prompts instructing IBM Granite models to ground all tactical recommendations in physical telemetry (Kp indices, solar wind velocity, and gamma flux).
- Structured deterministic JSON schemas for mission briefings and crisis evaluations, ensuring model outputs parse reliably in the frontend.

### Debugging & Quality Assurance
- Resolved Next.js 16 build-time static rendering conflicts with dynamic API route handlers.
- Configured graceful network fallbacks ensuring the platform seamlessly degrades to pre-calibrated telemetry if external agency endpoints encounter rate limits.
- Validated TypeScript type-safety across all routes, achieving a 100% clean production build.

---

## 4. AI Approach & Architecture

```
[ Real-Time Data Sources ]
  - NOAA SWPC (Planetary-K, Real-Time Solar Wind, Alerts)
  - NASA NeoWs (Near-Earth Asteroid Close Approaches)
  - NASA DONKI (Space Weather Database of Notifications)
              |
              v
[ NEXUS Server Route Handlers ]
  - /api/space-weather  (Aggregated space weather feed)
  - /api/neo            (Orbital parameters & close-approach vectors)
  - /api/briefing       (Telemetry-grounded briefing synthesis)
  - /api/chat           (Flight controller operational assistant)
  - /api/evaluate       (Flight simulator tactical decision grading)
              |
              v
[ IBM watsonx.ai Foundation Layer ]
  - Region: eu-de (Frankfurt) / us-south (Dallas)
  - Foundation Model: ibm/granite-4-h-small & ibm/granite-3-8b-instruct
  - Endpoint: /ml/v1/text/chat & /ml/v1/text/generation
  - IAM Bearer Token Exchange with automated expiry caching
              |
              v
[ Dual-Mode Frontend Execution Engine ]
  - Live Flight Ops: Live calls to IBM Granite and real-time NASA/NOAA APIs
  - Demo Simulation: Offline-safe presentation mode with calibrated space data
  - 1-Click Mode Toggle: Instant switching in the mission control status bar
```

### Prompt Grounding and Safety Verification
To prevent hallucinations in safety-critical space scenarios, all prompts sent to IBM Granite strictly separate numerical sensor data from instruction text. The model is constrained to:
1. Ground every recommendation in supplied physical metrics.
2. Provide an explicit operational directive: `GO`, `CONDITIONAL`, or `NO-GO`.
3. Generate a confidence score (70-99%) and structured category breakdowns.

---

## 5. Technology Stack

| Layer | Technology |
|---|---|
| Framework | Next.js 16 (App Router, Turbopack) |
| Runtime | React 19, TypeScript 5 |
| Styling | Tailwind CSS v4, Vanilla CSS Custom Design Tokens |
| Animation | Framer Motion, HTML5 Canvas, SVG Rendering |
| AI Foundation | IBM Granite (`ibm/granite-4-h-small`, `ibm/granite-3-8b-instruct`) via IBM watsonx.ai |
| Primary Tool | IBM Bob (Architecture, Agent, Plan, Ask) |
| External APIs | NOAA SWPC Services, NASA Open Data (NeoWs, DONKI) |
| State Management | React Context (`MissionConfigContext`), TanStack Query |
| Icons | Lucide React |

---

## 6. Getting Started

### Prerequisites
- Node.js 18.18 or higher
- npm 9 or higher

### Installation

```bash
# 1. Clone the repository
git clone https://github.com/piyush28verma/nexus-mission-intelligence.git

# 2. Enter the repository directory
cd nexus-mission-intelligence

# 3. Install dependencies
npm install
```

### Environment Configuration

```bash
# Copy the environment template
cp .env.local.example .env.local
```

The application runs immediately in **Demo Simulation Mode** without any API keys.

To connect live IBM Granite and NASA feeds, supply your credentials in `.env.local`:

```env
# Execution Mode (false = live APIs, true = simulation)
DEMO_MODE=false
NEXT_PUBLIC_DEMO_MODE=false

# IBM watsonx.ai Credentials
NEXT_PUBLIC_WATSONX_API_KEY=your_ibm_cloud_iam_api_key
NEXT_PUBLIC_WATSONX_URL=https://eu-de.ml.cloud.ibm.com
NEXT_PUBLIC_WATSONX_PROJECT_ID=your_watsonx_project_id

# NASA Open Data API Key
NEXT_PUBLIC_NASA_API_KEY=your_nasa_api_key
```

### Running the Application

```bash
# Start the local development server
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

To verify production compilation:

```bash
npm run build
```

---

## 7. Dual-Mode Execution: Demo Simulation vs Live Flight Ops

NEXUS includes an in-app execution mode switcher in the top navigation bar:

1. **Demo Simulation Mode:**
   - Pre-calibrated space data and deterministic AI synthesis.
   - Designed for reliable offline hackathon presentations, judging demonstrations, and classroom training without risk of network timeouts or third-party rate limits.

2. **Live Flight Ops Mode:**
   - Actively connects to IBM Granite on watsonx.ai and queries live NOAA SWPC and NASA NeoWs endpoints.
   - Automatically reads credentials configured in `.env.local` with zero re-entry required.
   - Includes real-time connection diagnostic pings accessible via the Settings interface.

---

## 8. Repository Structure

```
nexus-mission-intelligence/
├── .bob/                           # IBM Bob configuration suite
│   ├── rules.md                    # Core project rules and SDLC standards
│   ├── rules-agent/AGENTS.md       # Coding rules and TypeScript constraints
│   ├── rules-plan/AGENTS.md        # Architectural planning standards
│   └── rules-ask/AGENTS.md         # Q&A and prompt engineering standards
├── src/
│   ├── app/
│   │   ├── api/                    # Server-side Route Handlers
│   │   │   ├── briefing/route.ts   # IBM Granite space weather synthesis
│   │   │   ├── chat/route.ts       # IBM Granite mission operations chat
│   │   │   ├── evaluate/route.ts   # IBM Granite crisis simulator evaluation
│   │   │   ├── neo/route.ts        # NASA NeoWs close-approach feed
│   │   │   └── space-weather/route.ts # NOAA SWPC real-time space weather
│   │   ├── asteroids/page.tsx      # Asteroid Risk Center & Keplerian radar
│   │   ├── classroom/page.tsx      # Mission Control Classroom crisis simulator
│   │   ├── dashboard/page.tsx      # Mission Intelligence space weather HUD
│   │   ├── discovery/page.tsx      # Discovery Agents autonomous observatory
│   │   ├── operations/page.tsx     # AI Operations Center & go/no-go advisor
│   │   ├── telemetry/page.tsx      # Spacecraft Telemetry & z-score anomaly monitor
│   │   ├── globals.css             # Space design tokens, nebula effects, HUD styling
│   │   ├── layout.tsx              # Root shell layout with responsive sidebar
│   │   └── page.tsx                # Mission Command headquarters landing page
│   ├── components/
│   │   ├── layout/                 # Sidebar, StatusBar, SettingsPanel, Providers
│   │   └── ui/                     # Card, Badge, and metric displays
│   ├── context/                    # MissionConfigContext (1-click mode switching)
│   └── lib/                        # IBM Watsonx, NASA, and NOAA service clients
├── .env.local.example              # Clean credential configuration template
├── package.json                    # Project dependencies and build scripts
└── README.md                       # Comprehensive platform documentation
```

---

## 9. Challenge Theme Alignment

| Challenge Requirement | NEXUS Implementation |
|---|---|
| **Advance Space Exploration with AI** | Translates high-volume, siloed space data into immediate operational decisions for flight controllers and astronauts. |
| **IBM Bob as Primary Tool** | Built end-to-end utilizing IBM Bob across Plan, Agent, and Ask modes with a dedicated `.bob` rule suite. |
| **AI as Core Functional Component** | IBM Granite powers daily space weather briefings, tactical go/no-go recommendations, conversational operations, and simulator grading. |
| **Space Data Accessibility** | Democratizes complex astrophysics and solar metrics into plain-language directives and educational simulations. |
| **Operational Safety & Feasibility** | Sliding-window z-score anomaly detection and Torino/Palermo impact scoring provide real-world utility for satellite operators and planetary defense teams. |

---

## 10. License

This project is licensed under the MIT License.
