"use client";

import { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Telescope, Star, Circle, Orbit, Play, Pause,
  Activity, Sparkles, AlertCircle, CheckCircle2, Eye,
  Radar, RotateCcw,
} from "lucide-react";
import Card, { CardHeader, CardTitle } from "@/components/ui/Card";
import Badge from "@/components/ui/Badge";

/* ── Agent Types ─────────────────────────────────────── */

interface Agent {
  id: string;
  name: string;
  type: "exoplanet" | "blackhole" | "galaxy";
  icon: React.ElementType;
  color: string;
  status: "scanning" | "analyzing" | "idle" | "discovery";
  confidence: number;
  observations: number;
  discoveries: number;
  lastAction: string;
}

interface Discovery {
  id: number;
  agentId: string;
  agentName: string;
  type: "exoplanet" | "blackhole" | "galaxy";
  name: string;
  ra: number; // right ascension (0-360)
  dec: number; // declination (-90 to 90)
  confidence: number;
  timestamp: Date;
  details: string;
}

const INITIAL_AGENTS: Agent[] = [
  {
    id: "exo-1", name: "Kepler Hunter", type: "exoplanet", icon: Orbit,
    color: "#38bdf8", status: "scanning", confidence: 0, observations: 0, discoveries: 0,
    lastAction: "Initializing transit detection pipeline...",
  },
  {
    id: "bh-1", name: "Horizon Seeker", type: "blackhole", icon: Circle,
    color: "#a78bfa", status: "scanning", confidence: 0, observations: 0, discoveries: 0,
    lastAction: "Calibrating X-ray/gravitational wave filters...",
  },
  {
    id: "gal-1", name: "Morpheus Classifier", type: "galaxy", icon: Star,
    color: "#fbbf24", status: "scanning", confidence: 0, observations: 0, discoveries: 0,
    lastAction: "Loading galaxy morphology CNN model...",
  },
];

const STAR_NAMES = ["Kepler-442", "TOI-700", "TRAPPIST-1", "HD 40307", "GJ 357", "K2-18", "Proxima Centauri", "Ross 128"];
const GALAXY_NAMES = ["NGC 1300", "M87", "Andromeda (M31)", "Whirlpool (M51)", "Sombrero (M104)", "Pinwheel (M101)"];
const BH_NAMES = ["Cygnus X-1", "GRS 1915+105", "A0620-00", "V404 Cygni", "GX 339-4"];

const EXOPLANET_DETAILS = ["Super-Earth in habitable zone, radius ~1.8 R⊕", "Hot Jupiter with 3.2-day orbital period", "Mini-Neptune with H₂O atmosphere detected", "Rocky world at 0.7 AU from K-dwarf host"];
const BH_DETAILS = ["Stellar-mass BH, ~12 M☉, X-ray binary", "Intermediate-mass candidate, gravitational lensing detected", "Supermassive BH at galactic center, ~4×10⁶ M☉"];
const GALAXY_DETAILS = ["Barred spiral, SBb classification, z=0.0054", "Elliptical galaxy, E3 type, active galactic nucleus", "Irregular dwarf galaxy, high star formation rate"];

/* ── Sky Map Canvas ──────────────────────────────────── */

function SkyMap({ discoveries }: { discoveries: Discovery[] }) {
  const width = 700;
  const height = 350;

  return (
    <div className="relative bg-[#050a14] rounded-xl border border-[#1b2d4a]/40 overflow-hidden">
      <svg viewBox={`0 0 ${width} ${height}`} className="w-full">
        {/* Grid lines */}
        {Array.from({ length: 13 }, (_, i) => i * 30).map((ra) => (
          <line key={`ra-${ra}`} x1={(ra / 360) * width} y1={0} x2={(ra / 360) * width} y2={height}
            stroke="#1b2d4a" strokeWidth="0.5" strokeDasharray="2,4" />
        ))}
        {Array.from({ length: 7 }, (_, i) => (i - 3) * 30).map((dec) => (
          <line key={`dec-${dec}`} x1={0} y1={((90 - dec) / 180) * height} x2={width} y2={((90 - dec) / 180) * height}
            stroke="#1b2d4a" strokeWidth="0.5" strokeDasharray="2,4" />
        ))}

        {/* Background stars */}
        {Array.from({ length: 80 }, (_, i) => ({
          x: (Math.sin(i * 4.7) * 0.5 + 0.5) * width,
          y: (Math.cos(i * 3.3) * 0.5 + 0.5) * height,
          r: 0.5 + Math.random() * 1,
        })).map((s, i) => (
          <circle key={`star-${i}`} cx={s.x} cy={s.y} r={s.r} fill="white" opacity={0.2 + Math.random() * 0.3} />
        ))}

        {/* Milky Way band (simplified) */}
        <ellipse cx={width / 2} cy={height / 2} rx={width * 0.45} ry={height * 0.12}
          fill="url(#milkyway)" transform={`rotate(-15 ${width / 2} ${height / 2})`} />
        <defs>
          <radialGradient id="milkyway">
            <stop offset="0%" stopColor="white" stopOpacity="0.04" />
            <stop offset="100%" stopColor="white" stopOpacity="0" />
          </radialGradient>
        </defs>

        {/* Discoveries */}
        {discoveries.map((d) => {
          const x = (d.ra / 360) * width;
          const y = ((90 - d.dec) / 180) * height;
          const color = d.type === "exoplanet" ? "#38bdf8" : d.type === "blackhole" ? "#a78bfa" : "#fbbf24";
          return (
            <g key={d.id}>
              <circle cx={x} cy={y} r="8" fill={color} opacity="0.1">
                <animate attributeName="r" values="6;12;6" dur="3s" repeatCount="indefinite" />
              </circle>
              <circle cx={x} cy={y} r="3" fill={color} opacity="0.9" />
              <text x={x + 6} y={y - 4} fill={color} fontSize="7" opacity="0.8">{d.name}</text>
            </g>
          );
        })}

        {/* Labels */}
        <text x="5" y="12" fill="#475569" fontSize="8">RA 0h</text>
        <text x={width - 40} y="12" fill="#475569" fontSize="8">RA 24h</text>
        <text x="5" y={height - 4} fill="#475569" fontSize="8">Dec -90°</text>
      </svg>
      <div className="absolute bottom-2 right-2 flex items-center gap-3 text-[9px]">
        <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-[#38bdf8]" />Exoplanet</span>
        <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-[#a78bfa]" />Black Hole</span>
        <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-[#fbbf24]" />Galaxy</span>
      </div>
    </div>
  );
}

/* ── Main Page ───────────────────────────────────────── */

export default function DiscoveryPage() {
  const [agents, setAgents] = useState<Agent[]>(INITIAL_AGENTS);
  const [discoveries, setDiscoveries] = useState<Discovery[]>([]);
  const [running, setRunning] = useState(true);
  const [telemetry, setTelemetry] = useState<string[]>([]);
  const discoveryId = useRef(0);

  useEffect(() => {
    if (!running) return;

    const interval = setInterval(() => {
      setAgents((prev) => {
        const updated = prev.map((agent) => {
          const statuses: Agent["status"][] = ["scanning", "analyzing", "idle", "scanning", "scanning", "analyzing"];
          const newStatus = statuses[Math.floor(Math.random() * statuses.length)];
          const newObs = agent.observations + (Math.random() > 0.4 ? 1 : 0);
          const newConf = Math.min(100, Math.max(0, agent.confidence + (Math.random() - 0.45) * 15));

          const actions: Record<string, string[]> = {
            exoplanet: ["Analyzing transit light curve...", "Computing BLS periodogram...", "Cross-referencing stellar catalog...", "Validating transit depth signal..."],
            blackhole: ["Scanning X-ray binary candidates...", "Processing gravitational wave template match...", "Analyzing accretion disk spectrum...", "Computing mass estimate from orbital dynamics..."],
            galaxy: ["Processing CCD image field...", "Running CNN morphology classifier...", "Measuring surface brightness profile...", "Computing Sersic index fit..."],
          };

          return {
            ...agent,
            status: newStatus,
            observations: newObs,
            confidence: Math.round(newConf),
            lastAction: actions[agent.type][Math.floor(Math.random() * actions[agent.type].length)],
          };
        });

        // Random discovery (5% chance per tick per agent)
        updated.forEach((agent) => {
          if (Math.random() < 0.05) {
            discoveryId.current++;
            const names = agent.type === "exoplanet" ? STAR_NAMES : agent.type === "blackhole" ? BH_NAMES : GALAXY_NAMES;
            const details = agent.type === "exoplanet" ? EXOPLANET_DETAILS : agent.type === "blackhole" ? BH_DETAILS : GALAXY_DETAILS;
            const name = `${names[Math.floor(Math.random() * names.length)]} ${String.fromCharCode(97 + Math.floor(Math.random() * 6))}`;

            const newDiscovery: Discovery = {
              id: discoveryId.current,
              agentId: agent.id,
              agentName: agent.name,
              type: agent.type,
              name,
              ra: Math.random() * 360,
              dec: -90 + Math.random() * 180,
              confidence: 60 + Math.floor(Math.random() * 40),
              timestamp: new Date(),
              details: details[Math.floor(Math.random() * details.length)],
            };

            setDiscoveries((prev) => [newDiscovery, ...prev].slice(0, 30));
            agent.discoveries++;
            agent.status = "discovery";
            agent.lastAction = `🎉 Discovery: ${name}`;

            setTelemetry((prev) => [
              `[${new Date().toLocaleTimeString()}] ${agent.name}: DISCOVERY — ${name} (${newDiscovery.confidence}% confidence)`,
              ...prev,
            ].slice(0, 100));
          }
        });

        // Add telemetry log
        const agent = updated[Math.floor(Math.random() * updated.length)];
        setTelemetry((prev) => [
          `[${new Date().toLocaleTimeString()}] ${agent.name}: ${agent.lastAction}`,
          ...prev,
        ].slice(0, 100));

        return updated;
      });
    }, 2000);

    return () => clearInterval(interval);
  }, [running]);

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="max-w-7xl mx-auto space-y-6">
      <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-[#e0f2fe]">Discovery Agents Observatory</h1>
          <p className="text-sm text-[#475569]">Autonomous AI agents scanning deep space for exoplanets, black holes, and galaxies</p>
        </div>
        <div className="flex items-center gap-2">
          <Badge variant="success" pulse={running}>{running ? "SCANNING" : "PAUSED"}</Badge>
          <motion.div key={discoveries.length} initial={{ scale: 1.2 }} animate={{ scale: 1 }}>
            <Badge variant="info">{discoveries.length} DISCOVERIES</Badge>
          </motion.div>
          <button onClick={() => setRunning(!running)} className="p-2 rounded-lg border border-[#1b2d4a] hover:bg-[#1b2d4a]/40 transition-all hover:border-[#38bdf8]/20">
            {running ? <Pause className="w-4 h-4 text-[#fbbf24]" /> : <Play className="w-4 h-4 text-[#34d399]" />}
          </button>
        </div>
      </motion.div>

      {/* Agent Status Cards */}
      <div className="grid gap-4 sm:grid-cols-3">
        {agents.map((agent) => {
          const Icon = agent.icon;
          const statusColor = agent.status === "discovery" ? "#34d399" : agent.status === "analyzing" ? "#fbbf24" : agent.status === "scanning" ? "#38bdf8" : "#475569";
          return (
            <motion.div key={agent.id} layout>
              <Card accent={agent.status === "discovery" ? "#34d399" : undefined} className={agent.status === "discovery" ? "!border-[#34d399]/30" : ""}>
                <CardHeader>
                  <CardTitle icon={<Icon className="w-4 h-4" />}>{agent.name}</CardTitle>
                  <Badge variant={agent.status === "discovery" ? "success" : agent.status === "analyzing" ? "warning" : "info"} pulse={agent.status === "scanning"}>
                    {agent.status.toUpperCase()}
                  </Badge>
                </CardHeader>

                {/* Confidence bar */}
                <div className="mb-3">
                  <div className="flex justify-between text-xs mb-1">
                    <span className="text-[#475569]">Detection Confidence</span>
                    <span className="tabular-nums" style={{ color: agent.color }}>{agent.confidence}%</span>
                  </div>
                  <div className="h-2 rounded-full bg-[#0d1b2a] overflow-hidden border border-[#1b2d4a]/20">
                    <motion.div
                      className="h-full rounded-full"
                      style={{ backgroundColor: agent.color }}
                      animate={{ width: `${agent.confidence}%` }}
                      transition={{ duration: 0.5 }}
                    />
                  </div>
                </div>

                <div className="flex justify-between text-xs text-[#475569] mb-2">
                  <span>Obs: <strong className="text-[#7dd3fc]">{agent.observations}</strong></span>
                  <span>Discoveries: <strong className="text-[#34d399]">{agent.discoveries}</strong></span>
                </div>

                <p className="text-[10px] text-[#475569] truncate">{agent.lastAction}</p>
              </Card>
            </motion.div>
          );
        })}
      </div>

      <div className="grid gap-6 lg:grid-cols-[1fr_350px]">
        {/* Sky Map */}
        <Card>
          <CardHeader>
            <CardTitle icon={<Eye className="w-4 h-4" />}>All-Sky Discovery Map</CardTitle>
            <Badge variant="info">RA/Dec Projection</Badge>
          </CardHeader>
          <SkyMap discoveries={discoveries} />
        </Card>

        {/* Discovery Feed */}
        <Card className="max-h-[500px] flex flex-col">
          <CardHeader>
            <CardTitle icon={<Sparkles className="w-4 h-4" />}>Discovery Feed</CardTitle>
          </CardHeader>
          <div className="flex-1 overflow-y-auto space-y-2">
            {discoveries.length === 0 ? (
              <div className="text-center py-8 text-[#475569]">
                <Telescope className="w-8 h-8 mx-auto mb-2" />
                <p className="text-sm">Agents are scanning... Discoveries will appear here.</p>
              </div>
            ) : (
              <AnimatePresence>
                {discoveries.map((d) => {
                  const color = d.type === "exoplanet" ? "#38bdf8" : d.type === "blackhole" ? "#a78bfa" : "#fbbf24";
                  return (
                    <motion.div
                      key={d.id}
                      initial={{ opacity: 0, x: -20 }}
                      animate={{ opacity: 1, x: 0 }}
                      className="rounded-lg bg-[#0a1628] border border-[#1b2d4a]/40 p-3"
                    >
                      <div className="flex items-center gap-2 mb-1">
                        <div className="w-2 h-2 rounded-full" style={{ backgroundColor: color }} />
                        <span className="text-xs font-medium" style={{ color }}>{d.name}</span>
                        <Badge variant={d.type === "exoplanet" ? "info" : d.type === "blackhole" ? "purple" : "warning"}>
                          {d.type}
                        </Badge>
                      </div>
                      <p className="text-[10px] text-[#475569]">{d.details}</p>
                      <div className="flex items-center gap-3 mt-1.5 text-[9px] text-[#475569]">
                        <span>Agent: {d.agentName}</span>
                        <span>Confidence: {d.confidence}%</span>
                        <span>RA: {d.ra.toFixed(1)}° Dec: {d.dec.toFixed(1)}°</span>
                      </div>
                    </motion.div>
                  );
                })}
              </AnimatePresence>
            )}
          </div>
        </Card>
      </div>

      {/* Telemetry Log */}
      <Card>
        <CardHeader>
          <CardTitle icon={<Activity className="w-4 h-4" />}>Agent Telemetry Log</CardTitle>
        </CardHeader>
        <div className="max-h-48 overflow-y-auto font-mono text-[10px] text-[#475569] space-y-0.5 bg-[#050a14] rounded-lg p-3">
          {telemetry.slice(0, 20).map((line, i) => (
            <div key={i} className={line.includes("DISCOVERY") ? "text-[#34d399] font-semibold" : ""}>{line}</div>
          ))}
          {telemetry.length === 0 && <div>Waiting for agent telemetry...</div>}
        </div>
      </Card>
    </motion.div>
  );
}
