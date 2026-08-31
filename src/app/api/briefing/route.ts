import { NextRequest, NextResponse } from "next/server";
import { generateText, getWatsonxConfig, isDemoMode } from "@/lib/watsonx";
import { fetchSpaceWeather, generateDemoSpaceWeather } from "@/lib/noaa";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json().catch(() => ({}));
    const forceDemo = body?.demo !== undefined ? body.demo : isDemoMode();
    const data = body?.data || (forceDemo ? generateDemoSpaceWeather() : await fetchSpaceWeather().catch(() => generateDemoSpaceWeather()));

    if (forceDemo) {
      const cond = data.kp >= 5 ? "elevated" : data.kp >= 3 ? "moderate" : "nominal";
      return NextResponse.json({
        summary: `Current space weather conditions are ${cond}. Solar wind speeds are clocking at ${data.solarWind?.speed || 420} km/s. The Kp index (${data.kp}) indicates ${cond === "nominal" ? "quiet geomagnetic" : "active geomagnetic"} conditions. NOAA models project low probability of severe disruptions over the next orbital cycle.`,
        recommendation: cond === "elevated" 
          ? "CONDITIONAL — Monitor solar wind speed trends before scheduling EVA operations. HF communication may experience intermittent degradation."
          : "GO — All systems nominal for planned operations. Maintain standard monitoring cadence.",
        confidence: cond === "elevated" ? 82 : 95,
        riskLevel: cond,
        source: "demo",
      });
    }

    const config = getWatsonxConfig();
    if (!config) {
      const cond = data.kp >= 5 ? "elevated" : data.kp >= 3 ? "moderate" : "nominal";
      return NextResponse.json({
        summary: `Current space weather conditions are ${cond}. Planetary Kp is ${data.kp} (${data.gScale}). Solar wind speed is ${data.solarWind?.speed || 400} km/s with Bz at ${data.solarWind?.bz || 0} nT.`,
        recommendation: data.kp >= 5 
          ? "CONDITIONAL — High latitude radio degradation expected. Review contingency procedures."
          : "GO — Spacecraft telemetry and atmospheric drag nominal. Clear for routine operations.",
        confidence: 88,
        riskLevel: cond,
        source: "fallback",
      });
    }

    const prompt = `Synthesize a structured mission intelligence briefing for space mission operations from this telemetry and space weather snapshot:
- Kp Index: ${data.kp} (${data.gScale})
- Solar Wind Speed: ${data.solarWind?.speed} km/s
- Proton Density: ${data.solarWind?.density} n/cm³
- Interplanetary Magnetic Field Bz: ${data.solarWind?.bz} nT
- Active Alerts: ${data.alerts?.length || 0}

Respond in strict JSON format:
{
  "summary": "2-3 concise operational sentences assessing magnetosphere, solar wind, and comms status",
  "recommendation": "GO or CONDITIONAL or NO-GO — clear one-line directive with action steps",
  "confidence": integer between 75 and 99,
  "riskLevel": "nominal" or "moderate" or "elevated"
}`;

    const res = await generateText(config, {
      prompt,
      systemPrompt: "You are IBM Granite AI generating mission briefings for NASA/ESA space operations. Output valid raw JSON only.",
      temperature: 0.2,
      maxTokens: 350,
    });

    try {
      // Parse JSON from model output
      const jsonMatch = res.text.match(/\{[\s\S]*\}/);
      if (jsonMatch) {
        const parsed = JSON.parse(jsonMatch[0]);
        return NextResponse.json({ ...parsed, source: "granite" });
      }
    } catch {
      // If parsing fails, return structured text
    }

    return NextResponse.json({
      summary: res.text,
      recommendation: data.kp >= 5 ? "CONDITIONAL — Heightened alert" : "GO — Nominal",
      confidence: 90,
      riskLevel: data.kp >= 5 ? "elevated" : "nominal",
      source: "granite",
    });
  } catch (error: any) {
    console.error("Briefing API error:", error);
    return NextResponse.json({
      summary: "Telemetry synthesis offline. Reverting to automated baseline telemetry monitoring.",
      recommendation: "GO — Caution advised on automated thresholds",
      confidence: 70,
      riskLevel: "nominal",
      source: "error",
    });
  }
}
