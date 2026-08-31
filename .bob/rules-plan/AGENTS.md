# AGENTS.md — Bob Plan Mode

Guidelines for IBM Bob when generating plans and system designs for NEXUS.

## Planning Protocol
1. **Understand Space Context**: Clarify physical constraints (solar cycles, orbital dynamics, radio absorption, radiation limits) before proposing mission architectures.
2. **Explicit Layer Separation**: Delineate whether logic lives in Server Route Handlers (`/api/*`), Client Components, or shared library clients (`src/lib/*`).
3. **Verify API Grounding**: Ensure all proposed AI features leverage IBM Granite prompts structured for deterministic verification and domain safety.
4. **Preserve Demo Reliability**: Never propose architectural changes that make the application dependent on unstable network access during judging.
