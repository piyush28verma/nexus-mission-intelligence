"use client";

import { useState, useEffect, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Sun, Wind, Gauge, AlertTriangle, Orbit, Sparkles,
  RefreshCw, Loader2, Shield, Activity, Zap, Globe2
} from "lucide-react";
import Card, { CardHeader, CardTitle } from "@/components/ui/Card";
import Badge from "@/components/ui/Badge";
import { useMissionConfig } from "@/context/MissionConfigContext";

/* ── Animated Kp Gauge ──────────────────────────────── */
function KpGauge({ value }: { value: number }) {
  const pct = Math.min(value / 9, 1) * 100;
  const color = value >= 7 ? "#f87171" : value >= 5 ? "#fbbf24" : value >= 3 ? "#38bdf8" : "#34d399";

  return (
    <div className="flex flex-col items-center gap-2">
      <div className="relative w-28 h-28">
        <svg viewBox="0 0 100 100" className="w-full h-full -rotate-90">
          <circle cx="50" cy="50" r="42" fill="none" stroke="#0d1b2a" strokeWidth="6" />
          <motion.circle
            cx="50" cy="50" r="42" fill="none"
            stroke={color} strokeWidth="6" strokeLinecap="round"
            initial={{ strokeDasharray: "0 264" }}
            animate={{ strokeDasharray: `${pct * 2.64} 264` }}
            transition={{ duration: 1.2, ease: "easeOut" }}
          />
          {/* Glow circle */}
          <motion.circle
            cx="50" cy="50" r="42" fill="none"
            stroke={color} strokeWidth="2" strokeLinecap="round"
            opacity={0.3}
            initial={{ strokeDasharray: "0 264" }}
            animate={{ strokeDasharray: `${pct * 2.64} 264` }}
            transition={{ duration: 1.2, ease: "easeOut" }}
            filter="blur(3px)"
          />
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <motion.span
            key={value}
            initial={{ scale: 1.5, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ duration: 0.5, type: "spring" }}
            className="text-3xl font-black tabular-nums"
            style={{ color }}
          >
            {value.toFixed(1)}
          </motion.span>
          <span className="text-[8px] text-[#475569] uppercase tracking-widest font-semibold mt-0.5">Kp Index</span>
        </div>
      </div>
    </div>
  );
}

/* ── Animated number component ──────────────────────── */
function AnimValue({ value, decimals = 0, color }: { value: number; decimals?: number; color?: string }) {
  return (
    <motion.span
      key={value}
      initial={{ y: 10, opacity: 0, filter: "blur(4px)" }}
      animate={{ y: 0, opacity: 1, filter: "blur(0px)" }}
      transition={{ duration: 0.4, ease: "easeOut" }}
      className="text-3xl font-bold tabular-nums inline-block"
      style={{ color: color || "#e0f2fe" }}
    >
      {typeof value === "number" ? value.toFixed(decimals) : value}
    </motion.span>
  );
}

export default function DashboardPage() {
  const { demoMode } = useMissionConfig();

  const [weather, setWeather] = useState({
    kp: 3.2,
    gScale: "G0 Quiet",
    solarWind: { speed: 420, density: 4.8, bz: 2.1 },
    largestFlare24h: "M2.1",
    radioBlackout: "R1",
    timestamp: new Date().toISOString(),
  });

  const [neos, setNeos] = useState<any[]>([
    { id: "1", name: "2024 YR14", diameter: 85, velocity: 18.2, missDistance: 0.0024, hazardous: true },
    { id: "2", name: "99942 Apophis", diameter: 340, velocity: 30.7, missDistance: 0.0002, hazardous: true },
    { id: "3", name: "101955 Bennu", diameter: 490, velocity: 27.8, missDistance: 0.0051, hazardous: true },
    { id: "4", name: "2023 DW", diameter: 65, velocity: 24.6, missDistance: 0.0123, hazardous: false },
  ]);

  const [briefing, setBriefing] = useState({
    summary: "Space weather conditions are nominal. Solar wind speeds are clocking within expected parameters. Kp index indicates quiet geomagnetic conditions.",
    recommendation: "GO — All systems nominal for planned operations. Maintain standard monitoring cadence.",
    confidence: 94,
    riskLevel: "nominal",
    source: "demo",
  });

  const [loading, setLoading] = useState(false);
  const [dataSource, setDataSource] = useState<string>("demo");
  const [lastUpdate, setLastUpdate] = useState(new Date());

  const fetchData = useCallback(async () => {
    setLoading(true);
    try {
      // 1. Fetch space weather
      const wxRes = await fetch(`/api/space-weather?demo=${demoMode}`);
      const wxJson = await wxRes.json();
      if (wxJson.data) {
        setWeather({
          kp: wxJson.data.kp || 3.0,
          gScale: wxJson.data.gScale || "G0 Quiet",
          solarWind: {
            speed: Math.round(wxJson.data.solarWind?.speed || 400),
            density: +(wxJson.data.solarWind?.density || 5).toFixed(1),
            bz: +(wxJson.data.solarWind?.bz || 0).toFixed(1),
          },
          largestFlare24h: wxJson.data.largestFlare24h || "M2.1",
          radioBlackout: wxJson.data.radioBlackout || "R1",
          timestamp: wxJson.data.timestamp || new Date().toISOString(),
        });
        setDataSource(wxJson.source);
      }

      // 2. Fetch NEOs
      const neoRes = await fetch(`/api/neo?demo=${demoMode}`);
      const neoJson = await neoRes.json();
      if (neoJson.neos && Array.isArray(neoJson.neos)) {
        setNeos(
          neoJson.neos.slice(0, 6).map((n: any) => ({
            id: n.id,
            name: n.name,
            diameter: n.diameter_max || Math.round((n.diameter_min + n.diameter_max) / 2) || 50,
            velocity: typeof n.velocity === "number" ? n.velocity : parseFloat(n.velocity) || 20,
            missDistance: typeof n.miss_distance_au === "number" ? +n.miss_distance_au.toFixed(4) : 0.005,
            hazardous: Boolean(n.hazardous),
          }))
        );
      }

      // 3. Fetch AI Briefing
      const briefRes = await fetch("/api/briefing", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ data: wxJson.data }),
      });
      const briefJson = await briefRes.json();
      if (briefJson.summary) {
        setBriefing(briefJson);
      }

      setLastUpdate(new Date());
    } catch (err) {
      console.warn("Failed to fetch dashboard data, keeping active state:", err);
    } finally {
      setLoading(false);
    }
  }, [demoMode]);

  useEffect(() => {
    fetchData();
    const interval = setInterval(fetchData, 60000);
    return () => clearInterval(interval);
  }, [fetchData]);

  const hazardousCount = neos.filter((n) => n.hazardous).length;

  const container = {
    hidden: { opacity: 0 },
    show: { opacity: 1, transition: { staggerChildren: 0.08 } },
  };
  const item = {
    hidden: { opacity: 0, y: 20, filter: "blur(8px)" },
    show: { opacity: 1, y: 0, filter: "blur(0px)", transition: { duration: 0.5 } },
  };

  return (
    <motion.div
      variants={container}
      initial="hidden"
      animate="show"
      className="max-w-7xl mx-auto space-y-6"
    >
      {/* Header */}
      <motion.div variants={item} className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <h1 className="text-2xl font-bold text-[#e0f2fe]">Mission Intelligence Dashboard</h1>
            <Badge variant={demoMode ? "warning" : "success"} pulse={!demoMode}>
              {demoMode ? "DEMO MODE" : "LIVE NOAA / NASA"}
            </Badge>
          </div>
          <p className="text-sm text-[#475569]">
            Real-time space weather, near-Earth objects, and AI mission briefings
          </p>
        </div>
        <div className="flex items-center gap-3">
          <Badge variant="info">
            FEED: {dataSource.toUpperCase()}
          </Badge>
          <button
            onClick={fetchData}
            disabled={loading}
            className="flex items-center gap-2 rounded-lg border border-[#1b2d4a] bg-[#0a1628] px-3 py-2 text-xs text-[#7dd3fc] hover:bg-[#1b2d4a]/50 transition-all disabled:opacity-50 hover:border-[#38bdf8]/20 cursor-pointer"
          >
            {loading ? <Loader2 className="w-3 h-3 animate-spin text-[#38bdf8]" /> : <RefreshCw className="w-3 h-3" />}
            Refresh Feeds
          </button>
        </div>
      </motion.div>

      {/* ── AI Mission Briefing ─────────────────────────── */}
      <motion.div variants={item}>
        <Card glow accent="#38bdf8" className="bg-gradient-to-br from-[#38bdf8]/[0.03] via-transparent to-[#a78bfa]/[0.03]">
          <CardHeader>
            <div className="flex items-center gap-2">
              <CardTitle icon={<Sparkles className="w-4 h-4 text-[#38bdf8]" />}>
                AI Mission Briefing — {briefing.source === "granite" ? "IBM Granite on watsonx.ai" : "Mission Intelligence Engine"}
              </CardTitle>
              {briefing.source === "granite" && (
                <Badge variant="purple">LIVE GRANITE 3.3</Badge>
              )}
            </div>
            <motion.div
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              transition={{ delay: 0.3, type: "spring" }}
            >
              <Badge variant={briefing.riskLevel === "elevated" ? "warning" : "success"}>
                {briefing.recommendation.split("—")[0].trim()}
              </Badge>
            </motion.div>
          </CardHeader>
          <motion.p
            key={briefing.summary}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.5 }}
            className="text-sm text-[#7dd3fc]/90 leading-relaxed mb-4 font-mono"
          >
            {briefing.summary}
          </motion.p>
          <div className="flex flex-wrap items-center gap-4 text-xs">
            <div className="flex items-center gap-1.5 text-[#475569]">
              <Shield className="w-3.5 h-3.5 text-[#38bdf8]" />
              <span>Confidence: <strong className="text-[#38bdf8]">{briefing.confidence}%</strong></span>
            </div>
            <div className="flex items-center gap-1.5">
              <Zap className="w-3.5 h-3.5 text-[#fbbf24]" />
              <span className="text-[#475569]">Recommendation: </span>
              <span className={briefing.riskLevel === "elevated" ? "text-[#fbbf24] font-semibold" : "text-[#34d399] font-semibold"}>
                {briefing.recommendation}
              </span>
            </div>
          </div>
        </Card>
      </motion.div>

      {/* ── Space Weather Grid ─────────────────────────── */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <motion.div variants={item}>
          <Card accent={weather.kp >= 5 ? "#f87171" : "#38bdf8"}>
            <CardHeader>
              <CardTitle icon={<Gauge className="w-4 h-4" />}>Kp Index</CardTitle>
              <Badge variant={weather.kp >= 5 ? "danger" : weather.kp >= 3 ? "warning" : "success"}>
                {weather.gScale}
              </Badge>
            </CardHeader>
            <KpGauge value={weather.kp} />
          </Card>
        </motion.div>

        <motion.div variants={item}>
          <Card>
            <CardHeader><CardTitle icon={<Wind className="w-4 h-4" />}>Solar Wind</CardTitle></CardHeader>
            <div className="flex items-baseline gap-1.5 mb-1">
              <AnimValue value={weather.solarWind.speed} color={weather.solarWind.speed > 500 ? "#fbbf24" : "#e0f2fe"} />
              <span className="text-xs text-[#475569]">km/s</span>
              {weather.solarWind.speed > 500 && <span className="text-xs text-[#f87171] font-medium">↑ Elevated</span>}
            </div>
            <p className="text-xs text-[#475569] mb-3">Wind Speed</p>
            <div className="pt-3 border-t border-[#1b2d4a]/30">
              <div className="flex items-baseline gap-1.5">
                <AnimValue value={weather.solarWind.density} decimals={1} />
                <span className="text-xs text-[#475569]">n/cm³</span>
              </div>
              <p className="text-xs text-[#475569]">Proton Density</p>
            </div>
          </Card>
        </motion.div>

        <motion.div variants={item}>
          <Card accent={weather.solarWind.bz < -5 ? "#f87171" : undefined}>
            <CardHeader><CardTitle icon={<Activity className="w-4 h-4" />}>Bz Component</CardTitle></CardHeader>
            <div className="flex items-baseline gap-1.5 mb-1">
              <AnimValue value={weather.solarWind.bz} decimals={1} color={weather.solarWind.bz < -5 ? "#f87171" : "#e0f2fe"} />
              <span className="text-xs text-[#475569]">nT</span>
              {weather.solarWind.bz < -5 && <span className="text-xs text-[#f87171] font-medium">↓ Southward</span>}
            </div>
            <p className="text-xs text-[#475569]">
              {weather.solarWind.bz < -5 ? "Storm favorable" : weather.solarWind.bz > 5 ? "Northward (quiet)" : "Near neutral"}
            </p>
          </Card>
        </motion.div>

        <motion.div variants={item}>
          <Card>
            <CardHeader>
              <CardTitle icon={<Sun className="w-4 h-4" />}>Solar Activity</CardTitle>
            </CardHeader>
            <div className="text-3xl font-bold text-[#fbbf24] mb-1">{weather.largestFlare24h}</div>
            <p className="text-xs text-[#475569] mb-3">Largest Flare (24h)</p>
            <div className="pt-3 border-t border-[#1b2d4a]/30">
              <div className="text-xl font-bold text-[#e0f2fe]">{weather.radioBlackout}</div>
              <p className="text-xs text-[#475569]">Radio Blackout Scale</p>
            </div>
          </Card>
        </motion.div>
      </div>

      {/* ── Near-Earth Objects ─────────────────────────── */}
      <motion.div variants={item}>
        <Card>
          <CardHeader>
            <CardTitle icon={<Orbit className="w-4 h-4" />}>Near-Earth Objects — Approach Vector</CardTitle>
            <div className="flex items-center gap-2">
              <Badge variant="info">{neos.length} TRACKED</Badge>
              <AnimatePresence>
                {hazardousCount > 0 && (
                  <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }} exit={{ scale: 0 }}>
                    <Badge variant="danger">
                      <AlertTriangle className="w-3 h-3 mr-1 inline" />
                      {hazardousCount} HAZARDOUS
                    </Badge>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </CardHeader>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-[#1b2d4a]/40 text-[#475569] text-[10px] uppercase tracking-wider">
                  <th className="pb-3 text-left font-semibold">Object Identifier</th>
                  <th className="pb-3 text-right font-semibold">Estimated Diameter (m)</th>
                  <th className="pb-3 text-right font-semibold">Velocity (km/s)</th>
                  <th className="pb-3 text-right font-semibold">Miss Distance (AU)</th>
                  <th className="pb-3 text-center font-semibold">Impact Risk</th>
                </tr>
              </thead>
              <tbody>
                <AnimatePresence>
                  {neos.map((neo, i) => (
                    <motion.tr
                      key={neo.id || neo.name}
                      initial={{ opacity: 0, x: -10 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: i * 0.05 }}
                      className="border-b border-[#1b2d4a]/20 hover:bg-[#1b2d4a]/10 transition-colors"
                    >
                      <td className="py-3 font-medium text-[#e0f2fe]">
                        <div className="flex items-center gap-2">
                          <div className={`w-1.5 h-1.5 rounded-full ${neo.hazardous ? "bg-[#f87171] shadow-[0_0_6px_rgba(248,113,113,0.5)]" : "bg-[#34d399]"}`} />
                          {neo.name}
                        </div>
                      </td>
                      <td className="py-3 text-right tabular-nums text-[#7dd3fc]">{neo.diameter}</td>
                      <td className="py-3 text-right tabular-nums text-[#7dd3fc]">{typeof neo.velocity === "number" ? neo.velocity.toFixed(1) : neo.velocity}</td>
                      <td className="py-3 text-right tabular-nums text-[#7dd3fc]">{neo.missDistance}</td>
                      <td className="py-3 text-center">
                        <Badge variant={neo.hazardous ? "danger" : "success"}>
                          {neo.hazardous ? "HAZARDOUS" : "SAFE"}
                        </Badge>
                      </td>
                    </motion.tr>
                  ))}
                </AnimatePresence>
              </tbody>
            </table>
          </div>
        </Card>
      </motion.div>

      {/* ── Data Sources ──────────────────────────────── */}
      <motion.div variants={item} className="flex flex-wrap gap-2 text-[10px] text-[#475569]">
        <span>Live Telemetry & Observation Feeds:</span>
        {["NOAA SWPC Planetary-K", "NOAA RTSW Solar Wind", "NASA NeoWs Close-Approach", "NASA DONKI CME/Flares", "IBM Granite 3.3"].map((s) => (
          <span key={s} className="px-2 py-0.5 rounded-md bg-[#0a1628] border border-[#1b2d4a]/30 hover:border-[#38bdf8]/15 transition-colors">{s}</span>
        ))}
        <span className="ml-auto tabular-nums font-mono">
          Last Synced: {lastUpdate.toLocaleTimeString("en-US", { hour: "2-digit", minute: "2-digit", second: "2-digit", timeZone: "UTC" })} UTC
        </span>
      </motion.div>
    </motion.div>
  );
}
