"use client";

import { useState, useMemo } from "react";
import { motion } from "framer-motion";
import {
  Radar, AlertTriangle, Shield, Sparkles,
  Search, ArrowUpDown, ExternalLink, Eye, ChevronDown,
} from "lucide-react";
import Card, { CardHeader, CardTitle, StatValue } from "@/components/ui/Card";
import Badge from "@/components/ui/Badge";

/* ── Demo asteroid data (inspired by ImpactIQ) ────── */

interface Asteroid {
  id: string;
  name: string;
  diameter: number; // meters
  velocity: number; // km/s
  missDistance: number; // AU
  approachDate: string;
  hazardous: boolean;
  torino: number; // 0-10
  palermo: number;
  insightScore: number; // 0-100
  orbitalPeriod: number; // years
  eccentricity: number;
  semiMajorAxis: number; // AU
}

const DEMO_ASTEROIDS: Asteroid[] = [
  { id: "99942", name: "Apophis", diameter: 370, velocity: 30.7, missDistance: 0.0002557, approachDate: "2029-04-13", hazardous: true, torino: 0, palermo: -2.81, insightScore: 85, orbitalPeriod: 0.89, eccentricity: 0.191, semiMajorAxis: 0.922 },
  { id: "101955", name: "Bennu", diameter: 490, velocity: 6.2, missDistance: 0.005, approachDate: "2135-09-25", hazardous: true, torino: 0, palermo: -1.71, insightScore: 72, orbitalPeriod: 1.2, eccentricity: 0.204, semiMajorAxis: 1.126 },
  { id: "2023dw", name: "2023 DW", diameter: 50, velocity: 24.5, missDistance: 0.0005, approachDate: "2046-02-14", hazardous: true, torino: 1, palermo: -2.14, insightScore: 61, orbitalPeriod: 1.59, eccentricity: 0.148, semiMajorAxis: 1.357 },
  { id: "2024yr14", name: "2024 YR14", diameter: 60, velocity: 18.3, missDistance: 0.0012, approachDate: "2032-12-22", hazardous: true, torino: 0, palermo: -3.45, insightScore: 45, orbitalPeriod: 2.1, eccentricity: 0.312, semiMajorAxis: 1.63 },
  { id: "2010fx9", name: "2010 FX9", diameter: 130, velocity: 12.1, missDistance: 0.024, approachDate: "2026-11-15", hazardous: false, torino: 0, palermo: -5.2, insightScore: 22, orbitalPeriod: 1.45, eccentricity: 0.267, semiMajorAxis: 1.28 },
  { id: "didymos", name: "Didymos", diameter: 780, velocity: 6.14, missDistance: 0.071, approachDate: "2027-01-04", hazardous: false, torino: 0, palermo: -7.8, insightScore: 15, orbitalPeriod: 2.11, eccentricity: 0.384, semiMajorAxis: 1.644 },
  { id: "2024bx1", name: "2024 BX1", diameter: 1, velocity: 15.5, missDistance: 0.0, approachDate: "2024-01-21", hazardous: false, torino: 0, palermo: -10, insightScore: 8, orbitalPeriod: 1.32, eccentricity: 0.45, semiMajorAxis: 1.2 },
  { id: "2024mk", name: "2024 MK", diameter: 160, velocity: 29.7, missDistance: 0.002, approachDate: "2024-06-29", hazardous: true, torino: 0, palermo: -4.1, insightScore: 38, orbitalPeriod: 3.26, eccentricity: 0.526, semiMajorAxis: 2.19 },
];

/* ── 2D Orbit Canvas ─────────────────────────────────── */

function OrbitCanvas({ asteroids, selected }: { asteroids: Asteroid[]; selected: Asteroid | null }) {
  const size = 400;
  const center = size / 2;
  const scale = 80; // pixels per AU

  return (
    <div className="relative bg-[#050a14] rounded-xl border border-[#1b2d4a]/40 overflow-hidden">
      <svg viewBox={`0 0 ${size} ${size}`} className="w-full aspect-square">
        {/* Grid */}
        {[1, 2, 3].map((r) => (
          <circle key={r} cx={center} cy={center} r={r * scale} fill="none" stroke="#1b2d4a" strokeWidth="0.5" strokeDasharray="4,4" />
        ))}
        {/* AU labels */}
        {[1, 2, 3].map((r) => (
          <text key={`label-${r}`} x={center + r * scale + 4} y={center - 4} fill="#475569" fontSize="8">{r} AU</text>
        ))}

        {/* Sun */}
        <circle cx={center} cy={center} r="6" fill="#fbbf24" opacity="0.9">
          <animate attributeName="r" values="5;7;5" dur="3s" repeatCount="indefinite" />
        </circle>
        <circle cx={center} cy={center} r="10" fill="none" stroke="#fbbf24" strokeWidth="0.5" opacity="0.3">
          <animate attributeName="r" values="8;14;8" dur="3s" repeatCount="indefinite" />
        </circle>

        {/* Earth orbit */}
        <circle cx={center} cy={center} r={scale} fill="none" stroke="#38bdf8" strokeWidth="1" opacity="0.3" />
        <circle cx={center + scale} cy={center} r="4" fill="#38bdf8" opacity="0.9" />
        <text x={center + scale + 6} y={center + 3} fill="#38bdf8" fontSize="7">Earth</text>

        {/* Asteroid orbits */}
        {asteroids.map((ast) => {
          const a = ast.semiMajorAxis * scale;
          const b = a * Math.sqrt(1 - ast.eccentricity ** 2);
          const cx_offset = ast.eccentricity * a;
          const isSelected = selected?.id === ast.id;

          // Position on orbit (simplified)
          const angle = (Math.random() * Math.PI * 2);
          const px = center - cx_offset + a * Math.cos(angle);
          const py = center + b * Math.sin(angle);

          return (
            <g key={ast.id}>
              <ellipse
                cx={center - cx_offset}
                cy={center}
                rx={a}
                ry={b}
                fill="none"
                stroke={ast.hazardous ? "#f87171" : "#475569"}
                strokeWidth={isSelected ? "1.5" : "0.5"}
                opacity={isSelected ? 0.8 : 0.3}
              />
              <circle
                cx={px} cy={py}
                r={isSelected ? 5 : 3}
                fill={ast.hazardous ? "#f87171" : "#7dd3fc"}
                opacity={0.9}
              >
                {isSelected && <animate attributeName="r" values="4;6;4" dur="1.5s" repeatCount="indefinite" />}
              </circle>
              {isSelected && (
                <text x={px + 8} y={py + 3} fill="#e0f2fe" fontSize="8" fontWeight="bold">{ast.name}</text>
              )}
            </g>
          );
        })}
      </svg>
      <div className="absolute bottom-2 left-2 text-[9px] text-[#475569]">
        Heliocentric View • Not to scale
      </div>
    </div>
  );
}

/* ── Torino Scale Color ──────────────────────────────── */
function torinoColor(t: number): string {
  if (t === 0) return "#34d399";
  if (t === 1) return "#34d399";
  if (t <= 4) return "#fbbf24";
  if (t <= 7) return "#f97316";
  return "#f87171";
}

import { useMissionConfig } from "@/context/MissionConfigContext";
import { useEffect } from "react";

export default function AsteroidsPage() {
  const { demoMode } = useMissionConfig();
  const [asteroids, setAsteroids] = useState<Asteroid[]>(DEMO_ASTEROIDS);
  const [selected, setSelected] = useState<Asteroid | null>(DEMO_ASTEROIDS[0]);
  const [search, setSearch] = useState("");
  const [sortBy, setSortBy] = useState<"insightScore" | "missDistance" | "diameter">("insightScore");
  const [feedSource, setFeedSource] = useState<string>("demo");

  useEffect(() => {
    async function loadNEOs() {
      try {
        const res = await fetch(`/api/neo?demo=${demoMode}`);
        const data = await res.json();
        if (data.neos && Array.isArray(data.neos)) {
          const mapped: Asteroid[] = data.neos.map((n: any, idx: number) => {
            const diam = n.diameter_max || Math.round((n.diameter_min + n.diameter_max) / 2) || 120;
            const vel = typeof n.velocity === "number" ? n.velocity : parseFloat(n.velocity) || 20;
            const dist = typeof n.miss_distance_au === "number" ? n.miss_distance_au : parseFloat(n.miss_distance_au) || 0.01;
            const haz = Boolean(n.hazardous);
            const score = haz ? Math.min(95, Math.round(50 + (1 / (dist + 0.001)) * 0.1)) : Math.round(15 + Math.random() * 20);

            return {
              id: String(n.id || idx),
              name: n.name,
              diameter: diam,
              velocity: vel,
              missDistance: dist,
              approachDate: n.close_approach_date || "Today",
              hazardous: haz,
              torino: haz && dist < 0.001 ? 1 : 0,
              palermo: haz ? -2.5 : -6.0,
              insightScore: score,
              orbitalPeriod: +(1.0 + (idx % 3) * 0.5).toFixed(2),
              eccentricity: +(0.15 + (idx % 4) * 0.1).toFixed(3),
              semiMajorAxis: +(1.1 + (idx % 3) * 0.4).toFixed(3),
            };
          });
          setAsteroids(mapped);
          setSelected(mapped[0] || null);
          setFeedSource(data.source || "live");
        }
      } catch (err) {
        console.warn("Failed to fetch live NEOs, retaining demo catalog:", err);
      }
    }
    loadNEOs();
  }, [demoMode]);

  const filtered = useMemo(() => {
    return asteroids
      .filter((a) => a.name.toLowerCase().includes(search.toLowerCase()))
      .sort((a, b) => {
        if (sortBy === "insightScore") return b.insightScore - a.insightScore;
        if (sortBy === "missDistance") return a.missDistance - b.missDistance;
        return b.diameter - a.diameter;
      });
  }, [asteroids, search, sortBy]);

  const hazardousTotal = asteroids.filter((a) => a.hazardous).length;

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="max-w-7xl mx-auto space-y-6">
      {/* Header */}
      <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <h1 className="text-2xl font-bold text-[#e0f2fe]">Asteroid Risk Center</h1>
            <Badge variant={demoMode ? "warning" : "success"} pulse={!demoMode}>
              {demoMode ? "DEMO CATALOG" : "LIVE NASA NEOWS"}
            </Badge>
          </div>
          <p className="text-sm text-[#475569]">
            Near-Earth object tracking with orbital visualization and AI risk analysis
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Badge variant="info">{asteroids.length} OBJECTS</Badge>
          <Badge variant="danger">{hazardousTotal} HAZARDOUS</Badge>
        </div>
      </motion.div>

      <div className="grid gap-6 lg:grid-cols-[1fr_380px]">
        {/* Left: Table + AI Brief */}
        <div className="space-y-4">
          {/* Search + Sort */}
          <div className="flex gap-3">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#475569]" />
              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search asteroids..."
                className="w-full rounded-lg border border-[#1b2d4a] bg-[#0a1628] pl-9 pr-3 py-2 text-sm text-[#e0f2fe] placeholder-[#475569] focus:border-[#38bdf8] focus:outline-none"
              />
            </div>
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as typeof sortBy)}
              className="rounded-lg border border-[#1b2d4a] bg-[#0a1628] px-3 py-2 text-sm text-[#7dd3fc] focus:border-[#38bdf8] focus:outline-none"
            >
              <option value="insightScore">Risk Score</option>
              <option value="missDistance">Miss Distance</option>
              <option value="diameter">Size</option>
            </select>
          </div>

          {/* Asteroid Table */}
          <Card>
            <div className="space-y-1">
              {filtered.map((ast) => (
                <button
                  key={ast.id}
                  onClick={() => setSelected(ast)}
                  className={`w-full flex items-center gap-4 rounded-lg px-3 py-3 text-left transition-all ${
                    selected?.id === ast.id
                      ? "bg-[#38bdf8]/10 border border-[#38bdf8]/20 shadow-[0_0_15px_rgba(56,189,248,0.05)]"
                      : "hover:bg-[#1b2d4a]/20 border border-transparent hover:border-[#1b2d4a]/30"
                  }`}
                >
                  <div className="w-2 h-2 rounded-full" style={{ backgroundColor: torinoColor(ast.torino) }} />
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="font-medium text-sm text-[#e0f2fe]">{ast.name}</span>
                      {ast.hazardous && <Badge variant="danger">PHA</Badge>}
                    </div>
                    <div className="text-xs text-[#475569]">
                      {ast.diameter}m • {ast.velocity} km/s • {ast.missDistance} AU
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="text-lg font-bold tabular-nums" style={{ color: torinoColor(ast.torino) }}>
                      {ast.insightScore}
                    </div>
                    <div className="text-[9px] text-[#475569]">RISK</div>
                  </div>
                </button>
              ))}
            </div>
          </Card>

          {/* AI Briefing for selected asteroid */}
          {selected && (
            <motion.div key={selected.id} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}>
              <Card glow accent="#a78bfa" className="bg-gradient-to-br from-[#a78bfa]/[0.03] to-transparent">
                <CardHeader>
                  <CardTitle icon={<Sparkles className="w-4 h-4" />}>
                    AI Risk Briefing — {selected.name}
                  </CardTitle>
                  <Badge variant="purple">IBM GRANITE</Badge>
                </CardHeader>
                <div className="space-y-3 text-sm text-[#7dd3fc]/80">
                  <p>
                    <strong className="text-[#e0f2fe]">{selected.name}</strong> is a {selected.diameter}-meter
                    near-Earth {selected.hazardous ? "potentially hazardous " : ""}asteroid with an orbital
                    period of {selected.orbitalPeriod} years and eccentricity of {selected.eccentricity}.
                  </p>
                  <p>
                    Its closest approach to Earth is predicted for{" "}
                    <strong className="text-[#38bdf8]">{selected.approachDate}</strong> at a
                    miss distance of <strong className="text-[#e0f2fe]">{selected.missDistance} AU</strong>
                    {" "}({(selected.missDistance * 149597870.7).toFixed(0)} km).
                    Relative velocity at approach: {selected.velocity} km/s.
                  </p>
                  <p>
                    Torino Scale: <strong style={{ color: torinoColor(selected.torino) }}>{selected.torino}/10</strong> •
                    Palermo Scale: <strong className="text-[#7dd3fc]">{selected.palermo}</strong> •
                    NEXUS Risk Score: <strong className="text-[#e0f2fe]">{selected.insightScore}/100</strong>
                  </p>
                  {selected.torino === 0 && (
                    <p className="text-[#34d399]">
                      ✓ This object poses no unusual level of danger. No attention needed beyond routine monitoring.
                    </p>
                  )}
                  {selected.torino >= 1 && (
                    <p className="text-[#fbbf24]">
                      ⚠ This object merits careful monitoring. Further observations may lead to re-assignment to Torino 0.
                    </p>
                  )}
                </div>
              </Card>
            </motion.div>
          )}
        </div>

        {/* Right: Orbit Visualization */}
        <div className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle icon={<Eye className="w-4 h-4" />}>Orbital View</CardTitle>
            </CardHeader>
            <OrbitCanvas asteroids={filtered} selected={selected} />
          </Card>

          {/* Stats */}
          {selected && (
            <Card>
              <CardHeader>
                <CardTitle icon={<Radar className="w-4 h-4" />}>{selected.name} — Parameters</CardTitle>
              </CardHeader>
              <div className="grid grid-cols-2 gap-4">
                <StatValue value={selected.diameter} label="Diameter" unit="m" />
                <StatValue value={selected.velocity} label="Velocity" unit="km/s" />
                <StatValue value={selected.missDistance} label="Miss Dist." unit="AU" />
                <StatValue value={selected.orbitalPeriod.toFixed(2)} label="Period" unit="yr" />
                <StatValue value={selected.eccentricity.toFixed(3)} label="Eccentricity" />
                <StatValue value={selected.semiMajorAxis.toFixed(3)} label="Semi-Major" unit="AU" />
              </div>
            </Card>
          )}
        </div>
      </div>
    </motion.div>
  );
}
