"use client";

import { useEffect, useState } from "react";
import { Wifi, WifiOff, Clock, Shield, Settings, Activity, Sparkles } from "lucide-react";
import { useMissionConfig } from "@/context/MissionConfigContext";

export function StatusBar() {
  const [time, setTime] = useState("");
  const [online, setOnline] = useState(true);
  const { demoMode, setDemoMode, setIsSettingsOpen } = useMissionConfig();

  useEffect(() => {
    const update = () => {
      const now = new Date();
      setTime(
        now.toLocaleTimeString("en-US", {
          hour: "2-digit",
          minute: "2-digit",
          second: "2-digit",
          hour12: false,
          timeZone: "UTC",
        }) + " UTC"
      );
    };
    update();
    const id = setInterval(update, 1000);
    setOnline(navigator.onLine);
    const on = () => setOnline(true);
    const off = () => setOnline(false);
    window.addEventListener("online", on);
    window.addEventListener("offline", off);
    return () => {
      clearInterval(id);
      window.removeEventListener("online", on);
      window.removeEventListener("offline", off);
    };
  }, []);

  return (
    <header className="sticky top-0 z-30 flex items-center gap-4 border-b border-[#1b2d4a]/30 bg-[#030810]/85 backdrop-blur-xl px-4 py-2.5 text-xs lg:pl-4 pl-14">
      {/* Mission status */}
      <div className="flex items-center gap-2.5">
        <div className="flex items-center gap-1.5">
          <div className="relative">
            <Shield className="w-3.5 h-3.5 text-[#34d399]" />
            <div className="absolute -top-0.5 -right-0.5 w-1.5 h-1.5 rounded-full bg-[#34d399] animate-pulse" />
          </div>
          <span className="text-[#34d399] font-semibold tracking-wide">NEXUS ONLINE</span>
        </div>
        <div className="w-px h-3 bg-[#1b2d4a]/50" />
        <span className="text-[#475569] font-medium hidden sm:inline">IBM Granite AI</span>
      </div>

      <div className="flex-1" />

      {/* Mode Switcher pill & Indicators */}
      <div className="flex items-center gap-2.5">
        {/* Direct 1-Click Mode Toggle Button */}
        <button
          onClick={() => setDemoMode(!demoMode)}
          className={`flex items-center gap-1.5 px-3 py-1 rounded-md border text-xs font-semibold transition-all hover:scale-105 cursor-pointer shadow-sm ${
            demoMode
              ? "bg-[#fbbf24]/10 border-[#fbbf24]/30 text-[#fbbf24] hover:bg-[#fbbf24]/20 shadow-[#fbbf24]/10"
              : "bg-[#34d399]/10 border-[#34d399]/30 text-[#34d399] hover:bg-[#34d399]/20 shadow-[#34d399]/10"
          }`}
          title="Click to toggle between Demo Simulation and Live Flight Ops"
        >
          {demoMode ? (
            <>
              <Activity className="w-3.5 h-3.5 text-[#fbbf24]" />
              <span>Demo Mode</span>
              <span className="text-[10px] text-[#fbbf24]/70 ml-1 hidden md:inline">• Click to go Live</span>
            </>
          ) : (
            <>
              <Sparkles className="w-3.5 h-3.5 text-[#34d399] animate-pulse" />
              <span>Live Flight Ops</span>
              <span className="text-[10px] text-[#34d399]/70 ml-1 hidden md:inline">• Live APIs Active</span>
            </>
          )}
        </button>

        {/* Quick Settings Icon Button */}
        <button
          onClick={() => setIsSettingsOpen(true)}
          className="flex items-center justify-center p-1.5 rounded-md border border-[#1b2d4a]/60 bg-[#0d1b2a]/60 text-[#7dd3fc]/70 hover:text-[#e0f2fe] hover:border-[#38bdf8]/40 hover:bg-[#1b2d4a]/40 transition-colors cursor-pointer"
          aria-label="Open settings"
          title="Mission Settings & API Credentials"
        >
          <Settings className="w-3.5 h-3.5" />
        </button>

        <div className="w-px h-3 bg-[#1b2d4a]/50 hidden sm:block" />

        <div className="hidden sm:flex items-center gap-1.5">
          {online ? (
            <Wifi className="w-3 h-3 text-[#34d399]" />
          ) : (
            <WifiOff className="w-3 h-3 text-[#f87171]" />
          )}
          <span className={`font-medium ${online ? "text-[#34d399]" : "text-[#f87171]"}`}>
            {online ? "Connected" : "Offline"}
          </span>
        </div>

        <div className="w-px h-3 bg-[#1b2d4a]/50 hidden sm:block" />

        <div className="hidden sm:flex items-center gap-1.5 text-[#7dd3fc]/80 font-mono tabular-nums">
          <Clock className="w-3 h-3 text-[#38bdf8]/50" />
          <span>{time}</span>
        </div>
      </div>
    </header>
  );
}
