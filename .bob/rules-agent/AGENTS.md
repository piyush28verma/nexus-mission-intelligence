# AGENTS.md — Bob Agent (Coding) Mode

Guidelines for IBM Bob when writing and refactoring code in the NEXUS repository.

## Rules & Constraints
1. **Never Break Production Build**: Always verify with `npm run build` after changes.
2. **Support Dual Mode**: All features must function in both **Live Flight Ops** (using `.env.local` keys for IBM Granite and NASA/NOAA APIs) and **Demo Simulation Mode**.
3. **Environment Security**: Never hardcode API keys or secrets in source files. Always read from `process.env` with fallback to `NEXT_PUBLIC_*`.
4. **Framer Motion Types**: When defining transitions, use supported strings (e.g. `"easeOut"`, `"easeInOut"`) or spring parameters rather than raw number arrays for ease.
5. **Component Modularity**: Keep UI components isolated in `src/components/ui/` and layouts in `src/components/layout/`.
6. **No Phantom Dependencies**: Only import packages listed in `package.json`.
