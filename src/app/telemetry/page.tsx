"use client";

import { useState, useEffect, useRef, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Activity, AlertTriangle, CheckCircle2, XCircle,
  Play, Pause, RotateCcw, Zap, TrendingUp,
  Thermometer, Cpu, Fuel, Radio, Shield,
} from "lucide-react";
import Card, { CardHeader, CardTitle } from "@/components/ui/Card";
import Badge from "@/components/ui/Badge";

/* ── Telemetry Channel ─────────────────────────────── */
interface TelemetryChannel {
  id: string;
  label: string;
  unit: string;
  icon: React.ElementType;
  color: string;
  min: number;
  max: number;
  nominal: [number, number];
  value: number;
  history: number[];
  anomaly: boolean;
  zScore: number;
}

function createChannel(id: string, label: string, unit: string, icon: React.ElementType, color: string, min: number, max: number, nominal: [number, number], initial: number): TelemetryChannel {
  return { id, label, unit, icon, color, min, max, nominal, value: initial, history: [initial], anomaly: false, zScore: 0 };
}

const INITIAL_CHANNELS: TelemetryChannel[] = [
  createChannel("temp_ext", "Ext. Temperature", "°C", Thermometer, "#38bdf8", -200, 200, [-50, 80], 22),
  createChannel("cpu_load", "CPU Load", "%", Cpu, "#a78bfa", 0, 100, [10, 75], 35),
  createChannel("fuel_level", "Fuel Reserves", "%", Fuel, "#34d399", 0, 100, [20, 100], 87),
  createChannel("signal_str", "Signal Strength", "dBm", Radio, "#fbbf24", -120, 0, [-80, -20], -45),
  createChannel("attitude_err", "Attitude Error", "°", TrendingUp, "#f87171", 0, 10, [0, 2], 0.3),
  createChannel("power_draw", "Power Draw", "W", Zap, "#f472b6", 0, 500, [50, 350], 180),
];

/* ── Z-score anomaly detection ─────────────────────── */
function computeZScore(values: number[], current: number): number {
  if (values.length < 5) return 0;
  const mean = values.reduce((s, v) => s + v, 0) / values.length;
  const variance = values.reduce((s, v) => s + (v - mean) ** 2, 0) / values.length;
  const std = Math.sqrt(variance);
  if (std === 0) return 0;
  return (current - mean) / std;
}

/* ── Animated Sparkline ──────────────────────────────── */
function Sparkline({ data, color, anomaly }: { data: number[]; color: string; anomaly: boolean }) {
  const width = 220;
  const height = 48;
  const recent = data.slice(-50);
  if (recent.length < 2) return null;

  const min = Math.min(...recent);
  const max = Math.max(...recent);
  const range = max - min || 1;

  const points = recent.map((v, i) => {
    const x = (i / (recent.length - 1)) * width;
    const y = height - ((v - min) / range) * (height - 6) - 3;
    return `${x},${y}`;
  }).join(" ");

  // Fill area
  const fillPoints = `0,${height} ${points} ${width},${height}`;
  const strokeColor = anomaly ? "#f87171" : color;

  return (
    <svg width={width} height={height} className="overflow-visible">
      {/* Fill gradient */}
      <defs>
        <linearGradient id={`grad-${anomaly}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={strokeColor} stopOpacity="0.15" />
          <stop offset="100%" stopColor={strokeColor} stopOpacity="0" />
        </linearGradient>
      </defs>
      <polygon points={fillPoints} fill={`url(#grad-${anomaly})`} />
      <polyline
        points={points}
        fill="none"
        stroke={strokeColor}
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
        opacity={0.9}
      />
      {/* Animated current value dot */}
      {recent.length > 0 && (() => {
        const lastX = width;
        const lastY = height - ((recent[recent.length - 1] - min) / range) * (height - 6) - 3;
        return (
          <g>
            <circle cx={lastX} cy={lastY} r="6" fill={strokeColor} opacity={0.15}>
              <animate attributeName="r" values="4;8;4" dur="2s" repeatCount="indefinite" />
            </circle>
            <circle cx={lastX} cy={lastY} r="3" fill={strokeColor}>
              {anomaly && <animate attributeName="r" values="3;5;3" dur="0.8s" repeatCount="indefinite" />}
            </circle>
          </g>
        );
      })()}
    </svg>
  );
}

/* ── Incident Log Entry ──────────────────────────────── */
interface Incident {
  id: number;
  timestamp: string;
  channel: string;
  severity: "warning" | "critical";
  message: string;
  zScore: number;
}

/* ── Main Page ───────────────────────────────────────── */

export default function TelemetryPage() {
  const [channels, setChannels] = useState<TelemetryChannel[]>(INITIAL_CHANNELS);
  const [running, setRunning] = useState(true);
  const [tick, setTick] = useState(0);
  const [incidents, setIncidents] = useState<Incident[]>([]);
  const [riskScore, setRiskScore] = useState(12);
  const faultInjected = useRef(false);
  const incidentId = useRef(0);

  useEffect(() => {
    if (!running) return;
    const interval = setInterval(() => {
      setTick((t) => t + 1);
      setChannels((prev) => {
        const newIncidents: Incident[] = [];
        const updated = prev.map((ch) => {
          let drift = 0;
          if (tick > 30 && ch.id === "attitude_err") {
            drift = Math.min((tick - 30) * 0.04, 3);
            faultInjected.current = true;
          }
          if (tick > 45 && ch.id === "temp_ext") drift = Math.min((tick - 45) * 0.8, 40);

          const noise = (Math.random() - 0.5) * (ch.max - ch.min) * 0.02;
          const newValue = Math.max(ch.min, Math.min(ch.max, ch.value + noise + drift));
          const newHistory = [...ch.history.slice(-100), newValue];
          const zScore = computeZScore(newHistory.slice(0, -1), newValue);
          const isAnomaly = Math.abs(zScore) > 2.5 || newValue < ch.nominal[0] || newValue > ch.nominal[1];

          if (isAnomaly && !ch.anomaly) {
            incidentId.current++;
            newIncidents.push({
              id: incidentId.current,
              timestamp: new Date().toISOString(),
              channel: ch.label,
              severity: Math.abs(zScore) > 3.5 ? "critical" : "warning",
              message: `${ch.label} anomaly: ${newValue.toFixed(1)}${ch.unit} (z=${zScore.toFixed(2)})`,
              zScore,
            });
          }

          return { ...ch, value: newValue, history: newHistory, anomaly: isAnomaly, zScore };
        });

        if (newIncidents.length > 0) {
          setIncidents((prev) => [...newIncidents, ...prev].slice(0, 50));
        }

        const anomalyCount = updated.filter((c) => c.anomaly).length;
        const maxZ = Math.max(...updated.map((c) => Math.abs(c.zScore)));
        setRiskScore(Math.min(100, Math.round(anomalyCount * 15 + maxZ * 8)));

        return updated;
      });
    }, 1000);
    return () => clearInterval(interval);
  }, [running, tick]);

  const reset = useCallback(() => {
    setChannels(INITIAL_CHANNELS.map(ch => ({ ...ch, value: ch.history[0], history: [ch.history[0]], anomaly: false, zScore: 0 })));
    setTick(0);
    setIncidents([]);
    setRiskScore(12);
    faultInjected.current = false;
  }, []);

  const anomalyCount = channels.filter((c) => c.anomaly).length;
  const riskColor = riskScore >= 60 ? "#f87171" : riskScore >= 30 ? "#fbbf24" : "#34d399";

  return (
    <div className="max-w-7xl mx-auto space-y-6">
      {/* Header */}
      <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-[#e0f2fe]">Spacecraft Telemetry Monitor</h1>
          <p className="text-sm text-[#475569]">
            Live telemetry simulation with z-score anomaly detection • <span className="font-mono tabular-nums text-[#38bdf8]/60">T+{tick}s</span>
          </p>
        </div>
        <div className="flex items-center gap-2">
          <AnimatePresence mode="wait">
            <motion.div key={anomalyCount > 0 ? "anomaly" : "nominal"} initial={{ scale: 0.8, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.8, opacity: 0 }}>
              <Badge variant={anomalyCount > 0 ? "danger" : "success"} pulse={anomalyCount > 0}>
                {anomalyCount > 0 ? `${anomalyCount} ANOMAL${anomalyCount > 1 ? "IES" : "Y"}` : "ALL NOMINAL"}
              </Badge>
            </motion.div>
          </AnimatePresence>
          <button onClick={() => setRunning(!running)} className="p-2 rounded-lg border border-[#1b2d4a] hover:bg-[#1b2d4a]/40 transition-all hover:border-[#38bdf8]/20">
            {running ? <Pause className="w-4 h-4 text-[#fbbf24]" /> : <Play className="w-4 h-4 text-[#34d399]" />}
          </button>
          <button onClick={reset} className="p-2 rounded-lg border border-[#1b2d4a] hover:bg-[#1b2d4a]/40 transition-all hover:border-[#38bdf8]/20">
            <RotateCcw className="w-4 h-4 text-[#7dd3fc]" />
          </button>
        </div>
      </motion.div>

      {/* Risk Meter */}
      <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}>
        <Card accent={riskColor} className="bg-gradient-to-r from-[#0d1b2a] to-transparent">
          <div className="flex items-center gap-6">
            <div className="text-center min-w-[60px]">
              <motion.div
                key={riskScore}
                initial={{ scale: 1.3, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                className="text-4xl font-black tabular-nums"
                style={{ color: riskColor }}
              >
                {riskScore}
              </motion.div>
              <div className="text-[9px] text-[#475569] uppercase tracking-widest mt-1 font-semibold">Mission Risk</div>
            </div>
            <div className="flex-1">
              <div className="h-3 rounded-full bg-[#0d1b2a] overflow-hidden border border-[#1b2d4a]/30">
                <motion.div
                  className="h-full rounded-full"
                  style={{ backgroundColor: riskColor }}
                  animate={{ width: `${riskScore}%` }}
                  transition={{ duration: 0.5, ease: "easeOut" }}
                />
              </div>
              <div className="flex justify-between text-[8px] text-[#475569] mt-1 font-semibold uppercase tracking-wider">
                <span>Nominal</span><span>Moderate</span><span>Critical</span>
              </div>
            </div>
            <motion.div animate={{ rotate: riskScore >= 60 ? [0, -5, 5, -5, 5, 0] : 0 }} transition={{ duration: 0.5, repeat: riskScore >= 60 ? Infinity : 0, repeatDelay: 2 }}>
              <Shield className="w-8 h-8" style={{ color: riskColor }} />
            </motion.div>
          </div>
        </Card>
      </motion.div>

      {/* Telemetry Channels */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {channels.map((ch, i) => {
          const Icon = ch.icon;
          return (
            <motion.div
              key={ch.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.15 + i * 0.05 }}
            >
              <Card
                accent={ch.anomaly ? "#f87171" : undefined}
                className={ch.anomaly ? "!border-[#f87171]/30" : ""}
              >
                {/* Scan line effect for anomaly */}
                {ch.anomaly && (
                  <div className="absolute inset-0 overflow-hidden rounded-2xl pointer-events-none">
                    <div className="absolute inset-x-0 h-12 bg-gradient-to-b from-[#f87171]/5 to-transparent" style={{ animation: "scanLine 3s linear infinite" }} />
                  </div>
                )}
                <CardHeader>
                  <CardTitle icon={<Icon className="w-4 h-4" />}>{ch.label}</CardTitle>
                  <AnimatePresence mode="wait">
                    <motion.div key={ch.anomaly ? "a" : "n"} initial={{ scale: 0.5, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.5, opacity: 0 }}>
                      {ch.anomaly ? <Badge variant="danger" pulse>ANOMALY</Badge> : <Badge variant="success">NOMINAL</Badge>}
                    </motion.div>
                  </AnimatePresence>
                </CardHeader>
                <div className="flex items-end justify-between gap-4">
                  <div>
                    <motion.div
                      key={ch.value.toFixed(1)}
                      initial={{ y: 5, opacity: 0 }}
                      animate={{ y: 0, opacity: 1 }}
                      className="text-3xl font-bold tabular-nums"
                      style={{ color: ch.anomaly ? "#f87171" : ch.color }}
                    >
                      {ch.value.toFixed(1)}
                    </motion.div>
                    <div className="text-[10px] text-[#475569] mt-0.5 font-mono">
                      {ch.unit} • z={ch.zScore.toFixed(2)}
                    </div>
                    <div className="text-[9px] text-[#475569]/60 mt-1">
                      Nominal: {ch.nominal[0]}–{ch.nominal[1]} {ch.unit}
                    </div>
                  </div>
                  <Sparkline data={ch.history} color={ch.color} anomaly={ch.anomaly} />
                </div>
              </Card>
            </motion.div>
          );
        })}
      </div>

      {/* Incident Log */}
      <Card>
        <CardHeader>
          <CardTitle icon={<AlertTriangle className="w-4 h-4" />}>Incident Log</CardTitle>
          <Badge variant="info">{incidents.length} EVENTS</Badge>
        </CardHeader>
        {incidents.length === 0 ? (
          <div className="text-center py-8 text-[#475569]">
            <CheckCircle2 className="w-8 h-8 mx-auto mb-2 text-[#34d399]" />
            <p className="text-sm">No anomalies detected. All systems nominal.</p>
            <p className="text-[10px] mt-1 text-[#475569]/60">A progressive fault develops after ~30 ticks to demonstrate anomaly detection.</p>
          </div>
        ) : (
          <div className="space-y-2 max-h-64 overflow-y-auto">
            <AnimatePresence>
              {incidents.map((inc) => (
                <motion.div
                  key={inc.id}
                  initial={{ opacity: 0, x: -20, height: 0 }}
                  animate={{ opacity: 1, x: 0, height: "auto" }}
                  exit={{ opacity: 0, x: 20 }}
                  className={`flex items-start gap-3 rounded-lg px-3 py-2 text-xs ${
                    inc.severity === "critical" ? "bg-[#f87171]/5 border border-[#f87171]/15" : "bg-[#fbbf24]/5 border border-[#fbbf24]/15"
                  }`}
                >
                  {inc.severity === "critical" ? (
                    <XCircle className="w-4 h-4 text-[#f87171] flex-shrink-0 mt-0.5" />
                  ) : (
                    <AlertTriangle className="w-4 h-4 text-[#fbbf24] flex-shrink-0 mt-0.5" />
                  )}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="font-medium text-[#e0f2fe]">{inc.channel}</span>
                      <Badge variant={inc.severity === "critical" ? "danger" : "warning"}>{inc.severity}</Badge>
                    </div>
                    <p className="text-[#7dd3fc]/60 mt-0.5 font-mono text-[10px]">{inc.message}</p>
                  </div>
                  <span className="text-[#475569] flex-shrink-0 tabular-nums font-mono text-[10px]">
                    {new Date(inc.timestamp).toLocaleTimeString("en-US", { hour: "2-digit", minute: "2-digit", second: "2-digit" })}
                  </span>
                </motion.div>
              ))}
            </AnimatePresence>
          </div>
        )}
      </Card>
    </div>
  );
}
