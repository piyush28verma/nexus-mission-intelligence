"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  X, Settings, Zap, Key, Shield, CheckCircle2,
  AlertCircle, Globe, Satellite, RefreshCw, Cpu
} from "lucide-react";
import { useMissionConfig } from "@/context/MissionConfigContext";
import Badge from "@/components/ui/Badge";

export function SettingsPanel() {
  const {
    demoMode,
    setDemoMode,
    isSettingsOpen,
    setIsSettingsOpen,
  } = useMissionConfig();

  const [testingWatsonx, setTestingWatsonx] = useState(false);
  const [watsonxStatus, setWatsonxStatus] = useState<"idle" | "success" | "error">("idle");
  const [watsonxMsg, setWatsonxMsg] = useState("");

  const [testingNasa, setTestingNasa] = useState(false);
  const [nasaStatus, setNasaStatus] = useState<"idle" | "success" | "error">("idle");
  const [nasaMsg, setNasaMsg] = useState("");

  const testWatsonx = async () => {
    setTestingWatsonx(true);
    setWatsonxStatus("idle");
    setWatsonxMsg("");
    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message: "Confirm operational status of IBM Granite model.", demo: false }),
      });
      const data = await res.json();
      if (data.source === "granite") {
        setWatsonxStatus("success");
        setWatsonxMsg("Connected to IBM Granite on watsonx.ai (eu-de)! Response received.");
      } else {
        setWatsonxStatus("error");
        setWatsonxMsg(data.response || "Failed to reach IBM watsonx.ai. Verify credentials in .env.local.");
      }
    } catch (err: any) {
      setWatsonxStatus("error");
      setWatsonxMsg(err.message || "Network error pinging Watsonx endpoint");
    } finally {
      setTestingWatsonx(false);
    }
  };

  const testNasa = async () => {
    setTestingNasa(true);
    setNasaStatus("idle");
    setNasaMsg("");
    try {
      const res = await fetch("/api/neo?demo=false");
      const data = await res.json();
      if (data.source === "nasa-live") {
        setNasaStatus("success");
        setNasaMsg(`Connected! Received ${data.neos?.length || 0} live objects from NASA NeoWs API.`);
      } else {
        setNasaStatus("error");
        setNasaMsg("NASA API returned fallback. Check rate limits or API key.");
      }
    } catch (err: any) {
      setNasaStatus("error");
      setNasaMsg(err.message || "Network error fetching NASA API");
    } finally {
      setTestingNasa(false);
    }
  };

  if (!isSettingsOpen) return null;

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 bg-black/80 backdrop-blur-md"
          onClick={() => setIsSettingsOpen(false)}
        />

        <motion.div
          initial={{ scale: 0.95, opacity: 0, y: 20 }}
          animate={{ scale: 1, opacity: 1, y: 0 }}
          exit={{ scale: 0.95, opacity: 0, y: 20 }}
          transition={{ duration: 0.25 }}
          className="relative z-10 w-full max-w-xl rounded-2xl border border-[#1b2d4a] bg-[#050a14]/95 p-6 shadow-2xl backdrop-blur-2xl"
        >
          {/* Header */}
          <div className="flex items-center justify-between border-b border-[#1b2d4a]/50 pb-4">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#38bdf8]/10 border border-[#38bdf8]/20 text-[#38bdf8]">
                <Settings className="h-5 w-5" />
              </div>
              <div>
                <h2 className="text-lg font-bold text-[#e0f2fe]">Mission Control Settings</h2>
                <p className="text-xs text-[#7dd3fc]/60">Toggle execution mode & verify API connections</p>
              </div>
            </div>
            <button
              onClick={() => setIsSettingsOpen(false)}
              className="rounded-lg p-2 text-[#475569] hover:bg-[#1b2d4a]/40 hover:text-[#e0f2fe] transition-colors cursor-pointer"
            >
              <X className="h-5 w-5" />
            </button>
          </div>

          <div className="mt-6 space-y-5">
            {/* ── Mode Switcher ──────────────────────────────────────── */}
            <div className="rounded-xl border border-[#1b2d4a]/80 bg-[#0d1b2a]/60 p-4">
              <div className="flex items-center justify-between mb-3">
                <div className="flex items-center gap-2">
                  <Zap className="h-4 w-4 text-[#fbbf24]" />
                  <span className="text-sm font-semibold text-[#e0f2fe]">Execution Mode</span>
                </div>
                <Badge variant={demoMode ? "warning" : "success"} pulse={!demoMode}>
                  {demoMode ? "DEMO SIMULATION" : "LIVE FLIGHT OPS"}
                </Badge>
              </div>

              <div className="grid grid-cols-2 gap-3 p-1 rounded-lg bg-[#050a14] border border-[#1b2d4a]/50">
                <button
                  type="button"
                  onClick={() => setDemoMode(true)}
                  className={`flex flex-col items-center justify-center py-3 px-4 rounded-md transition-all text-center cursor-pointer ${
                    demoMode
                      ? "bg-[#fbbf24]/10 border border-[#fbbf24]/30 text-[#fbbf24] font-bold shadow-lg shadow-[#fbbf24]/5"
                      : "text-[#475569] hover:text-[#7dd3fc] hover:bg-[#1b2d4a]/20"
                  }`}
                >
                  <span className="text-sm font-bold">Demo Simulation</span>
                  <span className="text-[10px] opacity-70 mt-0.5">Reliable offline testing mode</span>
                </button>

                <button
                  type="button"
                  onClick={() => setDemoMode(false)}
                  className={`flex flex-col items-center justify-center py-3 px-4 rounded-md transition-all text-center cursor-pointer ${
                    !demoMode
                      ? "bg-[#34d399]/10 border border-[#34d399]/30 text-[#34d399] font-bold shadow-lg shadow-[#34d399]/5"
                      : "text-[#475569] hover:text-[#7dd3fc] hover:bg-[#1b2d4a]/20"
                  }`}
                >
                  <span className="text-sm font-bold">Live Flight Ops</span>
                  <span className="text-[10px] opacity-70 mt-0.5">Real-time NASA & live IBM Granite</span>
                </button>
              </div>
              <p className="text-[11px] text-[#475569] mt-2.5 leading-relaxed">
                {demoMode
                  ? "✓ Currently using pre-calibrated space data & simulated responses."
                  : "⚡ Active mode calling live IBM Granite on watsonx.ai & NASA APIs."}
              </p>
            </div>

            {/* ── Environment Configuration Status ────────────────────── */}
            <div className="rounded-xl border border-[#1b2d4a]/80 bg-[#0d1b2a]/60 p-4 space-y-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Key className="h-4 w-4 text-[#38bdf8]" />
                  <span className="text-sm font-semibold text-[#e0f2fe]">Configured Environment (.env.local)</span>
                </div>
                <Badge variant="success">LOADED</Badge>
              </div>

              <div className="space-y-2 text-xs">
                <div className="flex items-center justify-between p-2.5 rounded-lg bg-[#050a14] border border-[#1b2d4a]/40">
                  <div className="flex items-center gap-2">
                    <Cpu className="h-4 w-4 text-[#a78bfa]" />
                    <div>
                      <div className="font-semibold text-[#e0f2fe]">IBM watsonx.ai Granite</div>
                      <div className="text-[10px] text-[#475569]">Model: ibm/granite-4-h-small • Region: eu-de</div>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={testWatsonx}
                    disabled={testingWatsonx}
                    className="flex items-center gap-1.5 rounded-md border border-[#1b2d4a] bg-[#0a1628] px-2.5 py-1 text-[11px] text-[#7dd3fc] hover:border-[#38bdf8]/40 hover:bg-[#1b2d4a]/30 transition-all cursor-pointer disabled:opacity-50"
                  >
                    {testingWatsonx ? <RefreshCw className="h-3 w-3 animate-spin text-[#38bdf8]" /> : <Shield className="h-3 w-3 text-[#38bdf8]" />}
                    Ping Granite
                  </button>
                </div>

                {watsonxMsg && (
                  <p className={`text-[11px] rounded-lg p-2 font-mono ${watsonxStatus === "success" ? "bg-[#34d399]/10 text-[#34d399] border border-[#34d399]/20" : "bg-[#f87171]/10 text-[#f87171] border border-[#f87171]/20"}`}>
                    {watsonxMsg}
                  </p>
                )}

                <div className="flex items-center justify-between p-2.5 rounded-lg bg-[#050a14] border border-[#1b2d4a]/40">
                  <div className="flex items-center gap-2">
                    <Globe className="h-4 w-4 text-[#38bdf8]" />
                    <div>
                      <div className="font-semibold text-[#e0f2fe]">NASA Open Data API</div>
                      <div className="text-[10px] text-[#475569]">Feeds: NeoWs Close-Approach, DONKI Space Weather</div>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={testNasa}
                    disabled={testingNasa}
                    className="flex items-center gap-1.5 rounded-md border border-[#1b2d4a] bg-[#0a1628] px-2.5 py-1 text-[11px] text-[#7dd3fc] hover:border-[#38bdf8]/40 hover:bg-[#1b2d4a]/30 transition-all cursor-pointer disabled:opacity-50"
                  >
                    {testingNasa ? <RefreshCw className="h-3 w-3 animate-spin text-[#38bdf8]" /> : <Satellite className="h-3 w-3 text-[#38bdf8]" />}
                    Ping NASA
                  </button>
                </div>

                {nasaMsg && (
                  <p className={`text-[11px] rounded-lg p-2 font-mono ${nasaStatus === "success" ? "bg-[#34d399]/10 text-[#34d399] border border-[#34d399]/20" : "bg-[#f87171]/10 text-[#f87171] border border-[#f87171]/20"}`}>
                    {nasaMsg}
                  </p>
                )}
              </div>
            </div>

            {/* Close Button */}
            <div className="flex justify-end pt-2">
              <button
                type="button"
                onClick={() => setIsSettingsOpen(false)}
                className="flex items-center gap-2 rounded-xl bg-[#38bdf8] px-6 py-2 text-xs font-bold text-black hover:bg-[#7dd3fc] transition-colors cursor-pointer shadow-lg shadow-[#38bdf8]/20"
              >
                <CheckCircle2 className="h-4 w-4" /> Close Settings
              </button>
            </div>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
}
