import { NextRequest, NextResponse } from "next/server";
import { chat, getWatsonxConfig, isDemoMode, apiError } from "@/lib/watsonx";

const SYSTEM_PROMPT = `You are NEXUS AI, a mission intelligence assistant for space operations. You are powered by IBM Granite on watsonx.ai.

Your knowledge includes:
- Real-time space weather (Kp index, solar wind, geomagnetic storms)
- Near-Earth Object (NEO) tracking and asteroid risk assessment
- Satellite telemetry analysis and anomaly detection
- Mission planning (go/no-go decisions, launch windows, EVA scheduling)
- Space weather impacts on communications, GNSS, and power systems
- NASA, NOAA SWPC, JPL Sentry, and ESA data interpretation

Guidelines:
- Be concise but thorough. Use bullet points for complex answers.
- Always cite data sources when referencing specific values.
- Flag safety-critical information clearly.
- When unsure, say so — never fabricate data.
- Use technical language appropriate for mission operators.`;

/* ── Demo responses ───────────────────────────────────────────────────────── */

const DEMO_RESPONSES: Record<string, string> = {
  launch: "**Launch Window Assessment**\n\nBased on current space weather conditions:\n\n• **Kp Index**: 3.2 (G0 Quiet) — Within acceptable parameters for launch\n• **Solar Wind**: 420 km/s — Normal range\n• **Radiation**: No significant SPE events\n\n**Recommendation**: GO for launch operations. The next 6-hour window shows stable geomagnetic conditions. Monitor NOAA SWPC for any sudden CME arrivals.\n\n*Sources: NOAA SWPC, NASA DONKI*",
  kp: "**Kp Index Analysis**\n\nThe Kp index is a global geomagnetic activity indicator (0-9 scale):\n\n• **Current Kp**: 3.2 → G0 (Quiet conditions)\n• **GNSS Impact**: No significant degradation expected\n• **HF Radio**: Normal propagation at all latitudes\n• **Satellite Drag**: Minimal increase in LEO atmospheric drag\n\n**Threshold Reference**:\n- Kp ≥ 4: Minor storm (G1), possible GNSS fluctuations\n- Kp ≥ 5: Moderate storm (G2), HF radio degradation\n- Kp ≥ 7: Strong storm (G3), satellite anomalies possible\n\n*Source: NOAA SWPC Planetary K-index*",
  eva: "**EVA Risk Assessment**\n\nExtra-vehicular activity safety depends on radiation environment:\n\n• **Current Status**: Safe for EVA operations\n• **SPE Probability**: Low (< 5% in next 24h)\n• **Radiation Dose Rate**: Within acceptable limits\n• **Geomagnetic Shielding**: Effective (low Kp)\n\n**Recommendation**: PROCEED with planned EVA. Ensure radiation dosimeters are calibrated. Set abort threshold at 100 mGy/hr.\n\n⚠️ **Standing Order**: Abort EVA immediately if NOAA issues an S2+ solar radiation storm warning.\n\n*Sources: NOAA SWPC, NASA SRAG*",
  default: "I can help you with space weather analysis, mission planning, satellite telemetry interpretation, and NEO risk assessment. Here are some things you can ask:\n\n• \"What are current space weather conditions?\"\n• \"Is it safe to launch today?\"\n• \"Explain the Kp index and its impacts\"\n• \"Assess EVA radiation risk\"\n• \"What NEOs are approaching Earth?\"\n\nI have access to real-time NOAA SWPC, NASA NeoWs, and DONKI data when operating in Live Mode.",
};

function getDemoResponse(message: string): string {
  const lower = message.toLowerCase();
  if (lower.includes("launch") || lower.includes("satellite")) return DEMO_RESPONSES.launch;
  if (lower.includes("kp") || lower.includes("gps") || lower.includes("geomagnetic")) return DEMO_RESPONSES.kp;
  if (lower.includes("eva") || lower.includes("spacewalk") || lower.includes("radiation")) return DEMO_RESPONSES.eva;
  return DEMO_RESPONSES.default;
}

/* ── POST /api/chat ───────────────────────────────────────────────────────── */

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { message, history = [], demo } = body as {
      message: string;
      history?: { role: "user" | "assistant"; content: string }[];
      demo?: boolean;
    };

    if (!message?.trim()) {
      return apiError("Message is required", 400);
    }

    const forceDemo = demo !== undefined ? demo : isDemoMode();

    // Demo mode: return canned responses
    if (forceDemo) {
      await new Promise((r) => setTimeout(r, 600));
      return NextResponse.json({
        response: getDemoResponse(message),
        source: "demo",
      });
    }

    // Live mode: call IBM Granite
    const config = getWatsonxConfig();
    if (!config) {
      return NextResponse.json({
        response: getDemoResponse(message) + "\n\n---\n*⚠️ Running in fallback mode — IBM Watsonx API keys not configured. Set WATSONX_API_KEY and WATSONX_PROJECT_ID in environment.*",
        source: "fallback",
      });
    }

    const result = await chat(config, SYSTEM_PROMPT, history, message);
    return NextResponse.json({
      response: result.text,
      source: "granite",
      tokenUsage: result.tokenUsage,
    });
  } catch (error: any) {
    console.error("Chat API error:", error);
    return NextResponse.json({
      response: "I'm experiencing a temporary connection issue with IBM Granite. Please try again in a moment.\n\n*Error: " + (error.message || "Unknown error") + "*",
      source: "error",
    });
  }
}
