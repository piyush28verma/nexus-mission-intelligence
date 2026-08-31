"use client";

import { useState, useRef, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Satellite, Shield, MessageCircle, Send, CheckCircle2,
  XCircle, AlertTriangle, Sparkles, Clock, Plane, Radio,
  Camera, Wrench, Telescope, Rocket, User, Bot, ChevronDown,
} from "lucide-react";
import Card, { CardHeader, CardTitle, StatValue } from "@/components/ui/Card";
import Badge from "@/components/ui/Badge";

/* ── Mission Types (from Aura/spacewx) ───────────────── */

interface MissionType {
  id: string;
  name: string;
  icon: React.ElementType;
  description: string;
  riskFactors: string[];
}

const MISSIONS: MissionType[] = [
  { id: "cubesat", name: "CubeSat Launch", icon: Rocket, description: "Small satellite deployment to LEO", riskFactors: ["Solar radiation", "Geomagnetic storms", "Communication blackout"] },
  { id: "hf_ops", name: "HF Radio Operations", icon: Radio, description: "High-frequency communication window", riskFactors: ["Radio blackout (R-scale)", "D-layer absorption", "Auroral interference"] },
  { id: "aurora_photo", name: "Aurora Photography", icon: Camera, description: "Aurora observation expedition", riskFactors: ["Cloud cover", "Kp index", "Moon phase"] },
  { id: "sat_maint", name: "Satellite Maintenance", icon: Wrench, description: "On-orbit servicing operation", riskFactors: ["Space debris", "Solar particle events", "Attitude control"] },
  { id: "telescope_obs", name: "Telescope Observation", icon: Telescope, description: "Ground-based astronomical observation", riskFactors: ["Seeing conditions", "Satellite interference", "Light pollution"] },
  { id: "polar_flight", name: "Polar Route Flight", icon: Plane, description: "Trans-polar commercial aviation route", riskFactors: ["HF blackout risk", "Radiation dose", "GNSS degradation"] },
];

/* ── Risk Scorecard ──────────────────────────────────── */

interface RiskSystem {
  name: string;
  risk: "low" | "moderate" | "high" | "critical";
  score: number;
  detail: string;
}

const RISK_SYSTEMS: RiskSystem[] = [
  { name: "HF Communications", risk: "low", score: 15, detail: "No significant D-layer absorption expected" },
  { name: "GNSS Accuracy", risk: "moderate", score: 42, detail: "Ionospheric scintillation possible at high latitudes" },
  { name: "LEO Satellite Drag", risk: "low", score: 18, detail: "Atmospheric density within nominal parameters" },
  { name: "Power Grid", risk: "low", score: 8, detail: "GIC levels well below alert thresholds" },
  { name: "Polar Aviation", risk: "moderate", score: 35, detail: "Monitor Kp forecast for route adjustments" },
];

const riskColor: Record<string, string> = {
  low: "#34d399",
  moderate: "#fbbf24",
  high: "#f97316",
  critical: "#f87171",
};

/* ── Chat Interface ──────────────────────────────────── */

interface ChatMessage {
  id: number;
  role: "user" | "assistant";
  content: string;
  timestamp: Date;
}

const SUGGESTED_PROMPTS = [
  "What is the current space weather risk for a satellite launch?",
  "Explain the Kp index and what it means for GPS accuracy",
  "Should we schedule an EVA in the next 24 hours?",
  "What are the effects of a G3 geomagnetic storm on power grids?",
  "Summarize the risk of debris collision for ISS today",
];

const AI_RESPONSES: Record<string, string> = {
  default: "Based on current NOAA SWPC data and NASA telemetry, I can provide you with an analysis. The current Kp index is within the G0-G1 range, indicating quiet to minor geomagnetic activity. Solar wind speed is nominal at approximately 400 km/s.\n\nFor mission planning purposes:\n• **LEO operations**: GO — Low radiation environment\n• **HF Communications**: GO — No D-layer absorption events\n• **GNSS accuracy**: CONDITIONAL — Monitor for ionospheric scintillation at high latitudes\n\nI recommend maintaining standard monitoring cadence and checking NOAA 3-day forecast updates.",
  launch: "**CubeSat Launch Assessment:**\n\nCurrent conditions are favorable for launch operations.\n\n• Kp Index: 2 (G0 Quiet) — ✅ No geomagnetic interference expected\n• Solar Proton Flux: Below S1 threshold — ✅ Low radiation risk\n• Radio Blackout: R0 — ✅ Full communication capability\n\n**Recommendation: GO** — All space weather parameters within launch safety limits. Next 24h forecast shows low probability of degradation.\n\n*Confidence: 92% based on NOAA SWPC 3-day outlook*",
  kp: "The **Kp Index** (Planetarische Kennziffer) is a 0-9 scale that measures geomagnetic disturbance.\n\n| Kp | NOAA Scale | Impact |\n|---|---|---|\n| 0-3 | G0 Quiet | No significant impact |\n| 4 | G1 Minor | Weak power grid fluctuations, minor GPS degradation |\n| 5 | G2 Moderate | Voltage alerts, HF radio fade at higher latitudes |\n| 6 | G3 Strong | Surface charging on satellites, HF blackout |\n| 7 | G4 Severe | Widespread voltage control problems |\n| 8-9 | G5 Extreme | Grid transformer damage possible |\n\n**For GPS accuracy**: Kp ≥ 4 can cause ionospheric scintillation that degrades GNSS positioning, especially above 55° geomagnetic latitude. Precision agriculture (RTK) users should expect 2-10x position error during G2+ storms.",
  eva: "**EVA Scheduling Assessment:**\n\nBased on current data analysis:\n\n✅ **Solar Particle Environment**: Quiet — No elevated proton flux detected\n✅ **South Atlantic Anomaly**: Crew will transit SAA at nominal levels\n⚠️ **Forecast Note**: NOAA predicts a 25% chance of M-class flare from AR3842\n\n**Recommendation: CONDITIONAL GO**\n\nProceed with EVA preparation, but establish a solar flare abort threshold. If an M5+ flare occurs, terminate EVA within the established safe-haven timeline.\n\n*This assessment will be automatically updated if conditions change.*",
};

/* ── Main Page ───────────────────────────────────────── */

export default function OperationsPage() {
  const [selectedMission, setSelectedMission] = useState<MissionType>(MISSIONS[0]);
  const [chatMessages, setChatMessages] = useState<ChatMessage[]>([
    { id: 0, role: "assistant", content: "Hello! I'm NEXUS AI, your mission intelligence assistant powered by IBM Granite. Ask me about space weather conditions, mission risk assessments, or anything related to space operations. I have access to real-time NOAA and NASA data.", timestamp: new Date() },
  ]);
  const [chatInput, setChatInput] = useState("");
  const [isTyping, setIsTyping] = useState(false);
  const chatEndRef = useRef<HTMLDivElement>(null);
  const msgId = useRef(1);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [chatMessages]);

  const sendMessage = async () => {
    if (!chatInput.trim() || isTyping) return;

    const userText = chatInput.trim();
    const userMsg: ChatMessage = {
      id: msgId.current++,
      role: "user",
      content: userText,
      timestamp: new Date(),
    };
    setChatMessages((prev) => [...prev, userMsg]);
    setChatInput("");
    setIsTyping(true);

    try {
      // Build conversation history for API
      const history = chatMessages.map((m) => ({
        role: m.role,
        content: m.content,
      }));

      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message: userText, history }),
      });
      const data = await res.json();

      setChatMessages((prev) => [
        ...prev,
        {
          id: msgId.current++,
          role: "assistant",
          content: data.response || "No response received from AI model.",
          timestamp: new Date(),
        },
      ]);
    } catch (err: any) {
      setChatMessages((prev) => [
        ...prev,
        {
          id: msgId.current++,
          role: "assistant",
          content: "Network error communicating with NEXUS AI endpoint: " + err.message,
          timestamp: new Date(),
        },
      ]);
    } finally {
      setIsTyping(false);
    }
  };

  // Generate mission verdict
  const getVerdict = () => {
    const riskTotal = RISK_SYSTEMS.reduce((s, r) => s + r.score, 0) / RISK_SYSTEMS.length;
    if (riskTotal < 25) return { verdict: "GO", color: "#34d399", description: "All conditions favorable. Proceed with planned operations." };
    if (riskTotal < 50) return { verdict: "CONDITIONAL", color: "#fbbf24", description: "Some conditions require monitoring. Proceed with caution." };
    return { verdict: "NO-GO", color: "#f87171", description: "Elevated risk conditions. Postpone non-essential operations." };
  };
  const verdict = getVerdict();

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="max-w-7xl mx-auto space-y-6">
      <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }}>
        <h1 className="text-2xl font-bold text-[#e0f2fe]">AI Operations Center</h1>
        <p className="text-sm text-[#475569]">Mission window advisor, risk scorecard, and AI mission assistant</p>
      </motion.div>

      <div className="grid gap-6 lg:grid-cols-[1fr_400px]">
        {/* Left: Operations */}
        <div className="space-y-4">
          {/* Mission Window Advisor */}
          <Card glow accent={verdict.color}>
            <CardHeader>
              <CardTitle icon={<Shield className="w-4 h-4" />}>Mission Window Advisor</CardTitle>
              <motion.div
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                transition={{ type: "spring", bounce: 0.5, delay: 0.3 }}
                className="flex items-center gap-2 px-3 py-1.5 rounded-lg font-bold text-sm"
                style={{ backgroundColor: `${verdict.color}15`, color: verdict.color }}
              >
                {verdict.verdict === "GO" ? <CheckCircle2 className="w-4 h-4" /> : verdict.verdict === "NO-GO" ? <XCircle className="w-4 h-4" /> : <AlertTriangle className="w-4 h-4" />}
                {verdict.verdict}
              </motion.div>
            </CardHeader>
            <p className="text-sm text-[#7dd3fc]/80 mb-4">{verdict.description}</p>

            {/* Mission Type Selector */}
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 mb-4">
              {MISSIONS.map((m) => {
                const Icon = m.icon;
                const isSelected = selectedMission.id === m.id;
                return (
                  <button
                    key={m.id}
                    onClick={() => setSelectedMission(m)}
                    className={`flex items-center gap-2 rounded-lg px-3 py-2 text-xs transition-all ${
                      isSelected
                        ? "bg-[#38bdf8]/10 border border-[#38bdf8]/30 text-[#38bdf8]"
                        : "border border-[#1b2d4a] text-[#475569] hover:bg-[#1b2d4a]/30 hover:text-[#7dd3fc]"
                    }`}
                  >
                    <Icon className="w-3.5 h-3.5" />
                    <span className="truncate">{m.name}</span>
                  </button>
                );
              })}
            </div>

            {/* Selected mission details */}
            <div className="rounded-lg bg-[#0a1628] border border-[#1b2d4a]/40 p-4">
              <div className="flex items-center gap-2 mb-2">
                {(() => { const Icon = selectedMission.icon; return <Icon className="w-4 h-4 text-[#38bdf8]" />; })()}
                <span className="font-medium text-sm text-[#e0f2fe]">{selectedMission.name}</span>
              </div>
              <p className="text-xs text-[#475569] mb-3">{selectedMission.description}</p>
              <div className="space-y-1.5">
                {selectedMission.riskFactors.map((rf) => (
                  <div key={rf} className="flex items-center gap-2 text-xs">
                    <div className="w-1.5 h-1.5 rounded-full bg-[#fbbf24]" />
                    <span className="text-[#7dd3fc]/70">{rf}</span>
                  </div>
                ))}
              </div>
            </div>
          </Card>

          {/* Risk Scorecard */}
          <Card>
            <CardHeader>
              <CardTitle icon={<Satellite className="w-4 h-4" />}>Operational Risk Scorecard</CardTitle>
            </CardHeader>
            <div className="space-y-3">
              {RISK_SYSTEMS.map((sys) => (
                <div key={sys.name} className="space-y-1.5">
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-[#e0f2fe] font-medium">{sys.name}</span>
                    <Badge variant={sys.risk === "low" ? "success" : sys.risk === "moderate" ? "warning" : "danger"}>
                      {sys.risk.toUpperCase()}
                    </Badge>
                  </div>
                  <div className="h-2 rounded-full bg-[#0d1b2a] overflow-hidden border border-[#1b2d4a]/20">
                    <motion.div
                      className="h-full rounded-full"
                      style={{ backgroundColor: riskColor[sys.risk] }}
                      initial={{ width: 0 }}
                      animate={{ width: `${sys.score}%` }}
                      transition={{ duration: 1, ease: "easeOut", delay: 0.3 }}
                    />
                  </div>
                  <p className="text-[10px] text-[#475569]">{sys.detail}</p>
                </div>
              ))}
            </div>
          </Card>
        </div>

        {/* Right: AI Chat */}
        <div className="space-y-4">
          <Card className="flex flex-col h-[700px]">
            <CardHeader>
              <CardTitle icon={<MessageCircle className="w-4 h-4" />}>NEXUS AI Assistant</CardTitle>
              <Badge variant="purple">IBM GRANITE</Badge>
            </CardHeader>

            {/* Chat messages */}
            <div className="flex-1 overflow-y-auto space-y-4 mb-4 pr-1">
              {chatMessages.map((msg) => (
                <motion.div
                  key={msg.id}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className={`flex gap-3 ${msg.role === "user" ? "flex-row-reverse" : ""}`}
                >
                  <div className={`w-7 h-7 rounded-full flex items-center justify-center flex-shrink-0 ${
                    msg.role === "user" ? "bg-[#38bdf8]/20" : "bg-[#a78bfa]/20"
                  }`}>
                    {msg.role === "user" ? <User className="w-3.5 h-3.5 text-[#38bdf8]" /> : <Bot className="w-3.5 h-3.5 text-[#a78bfa]" />}
                  </div>
                  <div className={`max-w-[85%] rounded-xl px-3.5 py-2.5 text-sm leading-relaxed ${
                    msg.role === "user"
                      ? "bg-[#38bdf8]/10 border border-[#38bdf8]/20 text-[#e0f2fe]"
                      : "bg-[#0a1628] border border-[#1b2d4a]/40 text-[#7dd3fc]/90"
                  }`}>
                    <div className="whitespace-pre-wrap">{msg.content}</div>
                    <div className="text-[9px] text-[#475569] mt-1.5">
                      {msg.timestamp.toLocaleTimeString("en-US", { hour: "2-digit", minute: "2-digit" })}
                    </div>
                  </div>
                </motion.div>
              ))}
              {isTyping && (
                <div className="flex gap-3">
                  <div className="w-7 h-7 rounded-full flex items-center justify-center bg-[#a78bfa]/20">
                    <Bot className="w-3.5 h-3.5 text-[#a78bfa]" />
                  </div>
                  <div className="bg-[#0a1628] border border-[#1b2d4a]/40 rounded-xl px-4 py-3">
                    <div className="flex gap-1">
                      <div className="w-2 h-2 rounded-full bg-[#475569] animate-bounce" style={{ animationDelay: "0ms" }} />
                      <div className="w-2 h-2 rounded-full bg-[#475569] animate-bounce" style={{ animationDelay: "150ms" }} />
                      <div className="w-2 h-2 rounded-full bg-[#475569] animate-bounce" style={{ animationDelay: "300ms" }} />
                    </div>
                  </div>
                </div>
              )}
              <div ref={chatEndRef} />
            </div>

            {/* Suggested prompts */}
            {chatMessages.length <= 2 && (
              <div className="flex flex-wrap gap-1.5 mb-3">
                {SUGGESTED_PROMPTS.slice(0, 3).map((prompt) => (
                  <button
                    key={prompt}
                    onClick={() => { setChatInput(prompt); }}
                    className="rounded-lg border border-[#1b2d4a] px-2.5 py-1 text-[10px] text-[#475569] hover:bg-[#1b2d4a]/30 hover:text-[#7dd3fc] transition-colors"
                  >
                    {prompt.slice(0, 40)}...
                  </button>
                ))}
              </div>
            )}

            {/* Input */}
            <div className="flex gap-2">
              <input
                value={chatInput}
                onChange={(e) => setChatInput(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && sendMessage()}
                placeholder="Ask about mission conditions..."
                className="flex-1 rounded-lg border border-[#1b2d4a] bg-[#0a1628] px-3 py-2 text-sm text-[#e0f2fe] placeholder-[#475569] focus:border-[#38bdf8] focus:outline-none"
              />
              <button
                onClick={sendMessage}
                disabled={!chatInput.trim() || isTyping}
                className="rounded-lg bg-[#38bdf8] px-3 py-2 text-[#000] hover:bg-[#0ea5e9] transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
              >
                <Send className="w-4 h-4" />
              </button>
            </div>
          </Card>
        </div>
      </div>
    </motion.div>
  );
}
