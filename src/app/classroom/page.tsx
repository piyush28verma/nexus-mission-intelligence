"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  GraduationCap, Satellite, Plane, Radio, Telescope,
  Rocket, Shield, CheckCircle2, XCircle, ChevronRight,
  ArrowRight, RotateCcw, Sparkles, AlertTriangle, Star,
} from "lucide-react";
import Card, { CardHeader, CardTitle } from "@/components/ui/Card";
import Badge from "@/components/ui/Badge";

/* ── Roles ───────────────────────────────────────────── */
interface Role {
  id: string;
  name: string;
  icon: React.ElementType;
  description: string;
  color: string;
}

const ROLES: Role[] = [
  { id: "sat_ops", name: "Satellite Operator", icon: Satellite, description: "Monitor and protect LEO spacecraft during space weather events", color: "#38bdf8" },
  { id: "flight_dispatch", name: "Flight Dispatcher", icon: Plane, description: "Route polar flights safely during geomagnetic storms", color: "#34d399" },
  { id: "mission_plan", name: "Mission Planner", icon: Rocket, description: "Schedule launches and EVAs around space weather windows", color: "#a78bfa" },
  { id: "ham_radio", name: "Ham Radio Operator", icon: Radio, description: "Manage HF propagation during solar flare radio blackouts", color: "#fbbf24" },
  { id: "iss_eva", name: "ISS EVA Planner", icon: Shield, description: "Ensure crew safety during extra-vehicular activities", color: "#f472b6" },
];

/* ── Scenarios ───────────────────────────────────────── */
interface Scenario {
  id: string;
  name: string;
  date: string;
  description: string;
  kp: number;
  gScale: string;
  flareClass: string;
  solarWind: number;
  conditions: string;
  severity: "extreme" | "severe" | "strong" | "moderate" | "quiet";
}

const SCENARIOS: Scenario[] = [
  {
    id: "gannon_2024", name: "Gannon Storm (May 2024)", date: "May 10-11, 2024",
    description: "The strongest geomagnetic storm in ~20 years (G5 Extreme). Kp reached 9, aurora visible from Mexico, GPS disruptions across the US Midwest cost farmers $500M+.",
    kp: 9, gScale: "G5 Extreme", flareClass: "X5.8", solarWind: 850, conditions: "Extreme geomagnetic conditions",
    severity: "extreme",
  },
  {
    id: "halloween_2003", name: "Halloween Storms (2003)", date: "Oct 28 - Nov 2, 2003",
    description: "A series of massive solar flares and CMEs that damaged satellites (including GOES-12), caused a power blackout in Sweden, and diverted multiple polar flights.",
    kp: 9, gScale: "G5 Extreme", flareClass: "X17.2", solarWind: 1200, conditions: "Multiple X-class flares + fast CMEs",
    severity: "extreme",
  },
  {
    id: "quebec_1989", name: "Quebec Blackout (1989)", date: "March 13, 1989",
    description: "A G5 geomagnetic storm caused Hydro-Québec's power grid to collapse in 92 seconds, leaving 6 million people without power for 9 hours.",
    kp: 9, gScale: "G5 Extreme", flareClass: "X15", solarWind: 960, conditions: "Severe GIC (geomagnetically induced currents)",
    severity: "extreme",
  },
  {
    id: "starlink_2022", name: "Starlink Launch Loss (2022)", date: "February 3, 2022",
    description: "A minor G1 storm increased atmospheric drag, causing 38 of 49 newly-launched Starlink satellites to re-enter and burn up — a $50M+ loss from a 'minor' storm.",
    kp: 4, gScale: "G1 Minor", flareClass: "M1.0", solarWind: 480, conditions: "Elevated thermospheric density from minor storm",
    severity: "moderate",
  },
  {
    id: "quiet_day", name: "Quiet But Tempting Day", date: "Current conditions",
    description: "Low Kp, no active flares — but a large active region is rotating into geoeffective position. Do you launch today knowing conditions could change in 24h?",
    kp: 2, gScale: "G0 Quiet", flareClass: "C2.1", solarWind: 350, conditions: "Quiet now, but AR3842 is complex",
    severity: "quiet",
  },
];

/* ── Decision Options ────────────────────────────────── */
interface Decision {
  id: string;
  label: string;
  description: string;
  correct: boolean;
  explanation: string;
}

function getDecisions(roleId: string, scenarioId: string): Decision[] {
  // Base decisions that adapt to scenario severity
  const scenario = SCENARIOS.find((s) => s.id === scenarioId);
  const isExtreme = scenario?.severity === "extreme";
  const isQuiet = scenario?.severity === "quiet";

  if (roleId === "sat_ops") {
    return [
      { id: "safe_mode", label: "Put satellites in safe mode", description: "Retract solar panels, suspend non-essential operations", correct: isExtreme, explanation: isExtreme ? "Correct! During G5 conditions, satellite safe mode protects against surface charging and SEU damage." : "Over-cautious. G1 conditions don't warrant safe mode — you'd lose revenue unnecessarily." },
      { id: "monitor", label: "Increase monitoring cadence", description: "Double telemetry polling, alert on anomalies", correct: !isExtreme && !isQuiet, explanation: "Increasing monitoring is appropriate for moderate conditions. It catches developing issues without impacting operations." },
      { id: "normal_ops", label: "Continue normal operations", description: "Standard monitoring, no special action", correct: isQuiet, explanation: isQuiet ? "Reasonable for current quiet conditions, but keep an eye on AR3842's development." : "Dangerous during elevated conditions. You risk satellite damage from undetected charging." },
    ];
  }

  if (roleId === "flight_dispatch") {
    return [
      { id: "reroute", label: "Reroute all polar flights", description: "Divert trans-polar routes to lower latitudes", correct: isExtreme, explanation: isExtreme ? "Correct! G5 conditions cause complete HF blackout at polar latitudes. ICAO mandates rerouting." : "Unnecessary for minor conditions. Rerouting costs $100K+ per flight in extra fuel." },
      { id: "selective", label: "Selectively reroute high-latitude segments", description: "Reroute only flights above 78°N, monitor others", correct: !isExtreme && !isQuiet, explanation: "Good risk management. Selective rerouting balances safety with operational costs." },
      { id: "proceed", label: "Proceed with planned routes", description: "All flights continue on filed flight plans", correct: isQuiet, explanation: isQuiet ? "Acceptable. HF communications are fully operational in quiet conditions." : "Risky. HF radio is the only communication at polar latitudes — blackouts endanger crew." },
    ];
  }

  // Generic decisions for other roles
  return [
    { id: "postpone", label: "Postpone operations", description: "Delay all planned activities until conditions improve", correct: isExtreme, explanation: isExtreme ? "Correct! Safety first during extreme conditions." : "Too conservative for current conditions." },
    { id: "conditional", label: "Proceed with enhanced safety margins", description: "Continue with additional monitoring and abort criteria", correct: !isExtreme && !isQuiet, explanation: "Balanced approach — proceed cautiously with clear abort criteria." },
    { id: "proceed", label: "Proceed as planned", description: "No changes to scheduled operations", correct: isQuiet, explanation: isQuiet ? "Appropriate for quiet conditions." : "Insufficient caution for elevated conditions." },
  ];
}

/* ── Main Page ───────────────────────────────────────── */

type Phase = "role" | "scenario" | "briefing" | "decision" | "evaluation";

export default function ClassroomPage() {
  const [phase, setPhase] = useState<Phase>("role");
  const [selectedRole, setSelectedRole] = useState<Role | null>(null);
  const [selectedScenario, setSelectedScenario] = useState<Scenario | null>(null);
  const [selectedDecision, setSelectedDecision] = useState<Decision | null>(null);
  const [showResult, setShowResult] = useState(false);
  const [isEvaluating, setIsEvaluating] = useState(false);
  const [aiEvaluation, setAiEvaluation] = useState<any>(null);

  const reset = () => {
    setPhase("role");
    setSelectedRole(null);
    setSelectedScenario(null);
    setSelectedDecision(null);
    setShowResult(false);
    setAiEvaluation(null);
  };

  const handleDecisionSelect = async (d: Decision) => {
    setSelectedDecision(d);
    setShowResult(true);
    setPhase("evaluation");
    setIsEvaluating(true);

    try {
      const res = await fetch("/api/evaluate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          role: { title: selectedRole?.name, mission: selectedRole?.description },
          scenario: { name: selectedScenario?.name, kp: selectedScenario?.kp, event: selectedScenario?.conditions || selectedScenario?.description },
          decision: { label: d.label, text: d.description },
        }),
      });
      const data = await res.json();
      setAiEvaluation(data);
    } catch (err) {
      console.warn("Evaluation API error:", err);
    } finally {
      setIsEvaluating(false);
    }
  };

  const decisions = selectedRole && selectedScenario ? getDecisions(selectedRole.id, selectedScenario.id) : [];

  const severityColor: Record<string, string> = {
    extreme: "#f87171", severe: "#f97316", strong: "#fbbf24", moderate: "#38bdf8", quiet: "#34d399",
  };

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="max-w-4xl mx-auto space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-[#e0f2fe]">Mission Control Classroom</h1>
          <p className="text-sm text-[#475569]">Role-based decision simulation with AI evaluation</p>
        </div>
        {phase !== "role" && (
          <motion.button
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            onClick={reset}
            className="flex items-center gap-2 rounded-lg border border-[#1b2d4a] px-3 py-2 text-xs text-[#7dd3fc] hover:bg-[#1b2d4a]/30 transition-all hover:border-[#38bdf8]/20"
          >
            <RotateCcw className="w-3 h-3" /> Start Over
          </motion.button>
        )}
      </div>

      {/* Progress */}
      <div className="flex items-center gap-2 text-xs">
        {(["role", "scenario", "briefing", "decision", "evaluation"] as Phase[]).map((p, i) => (
          <div key={p} className="flex items-center gap-2">
            <motion.div
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              transition={{ delay: i * 0.1, type: "spring", bounce: 0.4 }}
              className={`w-7 h-7 rounded-full flex items-center justify-center text-[10px] font-bold transition-all ${
              phase === p ? "bg-[#38bdf8] text-[#000] shadow-[0_0_10px_rgba(56,189,248,0.3)]" : i < ["role", "scenario", "briefing", "decision", "evaluation"].indexOf(phase) ? "bg-[#34d399] text-[#000]" : "bg-[#1b2d4a] text-[#475569]"
            }`}>
              {i + 1}
            </motion.div>
            {i < 4 && <ChevronRight className="w-3 h-3 text-[#1b2d4a]" />}
          </div>
        ))}
      </div>

      {/* ── Phase 1: Role Selection ──────────────────── */}
      <AnimatePresence mode="wait">
        {phase === "role" && (
          <motion.div key="role" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -20 }}>
            <h2 className="text-lg font-semibold text-[#e0f2fe] mb-4">Choose Your Role</h2>
            <div className="grid gap-3 sm:grid-cols-2">
              {ROLES.map((role) => {
                const Icon = role.icon;
                return (
                  <button
                    key={role.id}
                    onClick={() => { setSelectedRole(role); setPhase("scenario"); }}
                    className="glass-card p-5 text-left hover:border-[#38bdf8]/30 transition-all hover:scale-[1.01] group"
                  >
                    <div className="flex items-center gap-3 mb-2">
                      <div className="p-2 rounded-lg" style={{ backgroundColor: `${role.color}15` }}>
                        <Icon className="w-5 h-5" style={{ color: role.color }} />
                      </div>
                      <span className="font-semibold text-[#e0f2fe] group-hover:text-[#38bdf8] transition-colors">{role.name}</span>
                    </div>
                    <p className="text-xs text-[#475569]">{role.description}</p>
                  </button>
                );
              })}
            </div>
          </motion.div>
        )}

        {/* ── Phase 2: Scenario Selection ────────────── */}
        {phase === "scenario" && (
          <motion.div key="scenario" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -20 }}>
            <h2 className="text-lg font-semibold text-[#e0f2fe] mb-4">Select a Scenario</h2>
            <div className="space-y-3">
              {SCENARIOS.map((sc) => (
                <button
                  key={sc.id}
                  onClick={() => { setSelectedScenario(sc); setPhase("briefing"); }}
                  className="w-full glass-card p-5 text-left hover:border-[#38bdf8]/30 transition-all group"
                >
                  <div className="flex items-center justify-between mb-2">
                    <span className="font-semibold text-[#e0f2fe] group-hover:text-[#38bdf8]">{sc.name}</span>
                    <Badge variant={sc.severity === "extreme" ? "danger" : sc.severity === "moderate" ? "warning" : "success"}>
                      {sc.gScale}
                    </Badge>
                  </div>
                  <p className="text-xs text-[#475569] mb-2">{sc.description}</p>
                  <div className="flex gap-4 text-[10px] text-[#7dd3fc]/60">
                    <span>Kp: {sc.kp}</span>
                    <span>Flare: {sc.flareClass}</span>
                    <span>Solar Wind: {sc.solarWind} km/s</span>
                  </div>
                </button>
              ))}
            </div>
          </motion.div>
        )}

        {/* ── Phase 3: Briefing ──────────────────────── */}
        {phase === "briefing" && selectedScenario && selectedRole && (
          <motion.div key="briefing" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -20 }}>
            <Card glow className="bg-gradient-to-br from-[#38bdf8]/5 to-transparent">
              <CardHeader>
                <CardTitle icon={<AlertTriangle className="w-4 h-4" />}>Mission Briefing</CardTitle>
                <Badge variant={selectedScenario.severity === "extreme" ? "danger" : "warning"}>
                  {selectedScenario.gScale}
                </Badge>
              </CardHeader>
              <div className="space-y-4">
                <div className="flex items-center gap-3 text-sm">
                  <Badge variant="info">{selectedRole.name}</Badge>
                  <span className="text-[#475569]">•</span>
                  <span className="text-[#7dd3fc]">{selectedScenario.name}</span>
                </div>
                <p className="text-sm text-[#7dd3fc]/80">{selectedScenario.conditions}</p>

                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                  <div className="rounded-lg bg-[#0a1628] p-3 text-center">
                    <div className="text-2xl font-bold" style={{ color: severityColor[selectedScenario.severity] }}>{selectedScenario.kp}</div>
                    <div className="text-[9px] text-[#475569]">Kp INDEX</div>
                  </div>
                  <div className="rounded-lg bg-[#0a1628] p-3 text-center">
                    <div className="text-lg font-bold text-[#f87171]">{selectedScenario.flareClass}</div>
                    <div className="text-[9px] text-[#475569]">FLARE CLASS</div>
                  </div>
                  <div className="rounded-lg bg-[#0a1628] p-3 text-center">
                    <div className="text-lg font-bold text-[#fbbf24]">{selectedScenario.solarWind}</div>
                    <div className="text-[9px] text-[#475569]">SOLAR WIND km/s</div>
                  </div>
                  <div className="rounded-lg bg-[#0a1628] p-3 text-center">
                    <div className="text-lg font-bold text-[#38bdf8]">{selectedScenario.gScale.split(" ")[0]}</div>
                    <div className="text-[9px] text-[#475569]">NOAA SCALE</div>
                  </div>
                </div>

                <button
                  onClick={() => setPhase("decision")}
                  className="w-full rounded-xl bg-gradient-to-r from-[#38bdf8] to-[#0ea5e9] py-3 text-sm font-semibold text-[#000] hover:shadow-lg hover:shadow-[#38bdf8]/20 transition-all"
                >
                  Make Your Decision <ArrowRight className="w-4 h-4 inline ml-2" />
                </button>
              </div>
            </Card>
          </motion.div>
        )}

        {/* ── Phase 4: Decision ──────────────────────── */}
        {phase === "decision" && selectedRole && selectedScenario && (
          <motion.div key="decision" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -20 }}>
            <h2 className="text-lg font-semibold text-[#e0f2fe] mb-4">
              As {selectedRole.name}, what do you do?
            </h2>
            <div className="space-y-3">
              {decisions.map((d) => (
                <button
                  key={d.id}
                  onClick={() => handleDecisionSelect(d)}
                  className="w-full glass-card p-5 text-left hover:border-[#38bdf8]/30 transition-all group cursor-pointer"
                >
                  <div className="font-semibold text-[#e0f2fe] group-hover:text-[#38bdf8] transition-colors mb-1">{d.label}</div>
                  <p className="text-xs text-[#475569]">{d.description}</p>
                </button>
              ))}
            </div>
          </motion.div>
        )}

        {/* ── Phase 5: Evaluation ────────────────────── */}
        {phase === "evaluation" && selectedDecision && selectedScenario && selectedRole && (
          <motion.div key="evaluation" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -20 }}>
            <Card glow className={selectedDecision.correct ? "bg-gradient-to-br from-[#34d399]/5 to-transparent !border-[#34d399]/30" : "bg-gradient-to-br from-[#f87171]/5 to-transparent !border-[#f87171]/30"}>
              <CardHeader>
                <div className="flex items-center gap-2">
                  <CardTitle icon={<Sparkles className="w-4 h-4 text-[#38bdf8]" />}>
                    AI Evaluation — {aiEvaluation?.source === "granite" ? "IBM Granite on watsonx.ai" : "Tactical Simulator Engine"}
                  </CardTitle>
                  {aiEvaluation?.source === "granite" && <Badge variant="purple">LIVE GRANITE</Badge>}
                </div>
                {selectedDecision.correct ? (
                  <Badge variant="success"><CheckCircle2 className="w-3 h-3 mr-1" /> CORRECT ACTION</Badge>
                ) : (
                  <Badge variant="danger"><XCircle className="w-3 h-3 mr-1" /> SUBOPTIMAL</Badge>
                )}
              </CardHeader>
              <div className="space-y-4">
                <div className="flex items-center gap-3 text-sm">
                  <span className="text-[#475569]">Your decision:</span>
                  <span className="font-medium text-[#e0f2fe]">{selectedDecision.label}</span>
                  {aiEvaluation?.score && (
                    <span className="ml-auto text-lg font-black text-[#38bdf8]">{aiEvaluation.score}/100</span>
                  )}
                </div>

                <div className="rounded-lg bg-[#0a1628] border border-[#1b2d4a]/40 p-4">
                  {isEvaluating ? (
                    <div className="flex items-center gap-2 text-xs text-[#7dd3fc]">
                      <Sparkles className="w-4 h-4 animate-spin text-[#38bdf8]" />
                      Generating AI tactical evaluation from IBM Granite...
                    </div>
                  ) : (
                    <p className="text-sm text-[#7dd3fc]/90 leading-relaxed font-mono">
                      {aiEvaluation?.feedback || selectedDecision.explanation}
                    </p>
                  )}
                </div>

                {/* AI Score breakdown categories */}
                {aiEvaluation?.breakdown && aiEvaluation.breakdown.length > 0 && (
                  <div className="grid gap-2 sm:grid-cols-3 pt-2">
                    {aiEvaluation.breakdown.map((item: any, i: number) => (
                      <div key={i} className="rounded-lg bg-[#0d1b2a]/60 border border-[#1b2d4a]/40 p-2.5 text-xs">
                        <div className="flex justify-between font-medium text-[#e0f2fe] mb-1">
                          <span className="truncate">{item.category}</span>
                          <span className="text-[#38bdf8] font-bold">{item.score}%</span>
                        </div>
                        <p className="text-[10px] text-[#475569] line-clamp-2">{item.comment}</p>
                      </div>
                    ))}
                  </div>
                )}

                {/* Show correct answer if wrong */}
                {!selectedDecision.correct && (
                  <div className="rounded-lg bg-[#34d399]/5 border border-[#34d399]/20 p-4">
                    <p className="text-xs text-[#34d399] font-medium mb-1">Recommended Flight Rule Protocol:</p>
                    <p className="text-sm text-[#7dd3fc]/80">
                      {decisions.find((d) => d.correct)?.label} — {decisions.find((d) => d.correct)?.explanation}
                    </p>
                  </div>
                )}

                <button
                  onClick={reset}
                  className="w-full rounded-xl border border-[#1b2d4a] bg-[#0a1628] py-3 text-sm font-medium text-[#7dd3fc] hover:bg-[#1b2d4a]/40 hover:border-[#38bdf8]/30 transition-all cursor-pointer"
                >
                  <RotateCcw className="w-4 h-4 inline mr-2" /> Try Another Scenario
                </button>
              </div>
            </Card>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}
