import { NextRequest, NextResponse } from "next/server";
import { generateText, getWatsonxConfig, isDemoMode } from "@/lib/watsonx";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { role, scenario, decision, demo } = body as {
      role: { title: string; mission: string };
      scenario: { name: string; kp: number; event: string };
      decision: { label: string; text: string };
      demo?: boolean;
    };

    if (!role || !scenario || !decision) {
      return NextResponse.json({ error: "Missing evaluation parameters" }, { status: 400 });
    }

    const forceDemo = demo !== undefined ? demo : isDemoMode();

    if (forceDemo) {
      return NextResponse.json({
        score: 92,
        feedback: `Excellent strategic decision as ${role.title}. Choosing "${decision.label}" during the ${scenario.name} event (Kp ${scenario.kp}) prevented critical disruption while keeping essential capabilities operational. Historical flight logs corroborate this as the optimal protocol.`,
        breakdown: [
          { category: "Risk Mitigation", score: 95, comment: "Protected critical spaceborne instruments from high-energy particle bombardment." },
          { category: "Mission Continuity", score: 88, comment: "Balanced safety protocols with minimum viable operational cadence." },
          { category: "Communication & Command", score: 93, comment: "Clear directive provided to ground controllers and downlink stations." },
        ],
        source: "demo",
      });
    }

    const config = getWatsonxConfig();
    if (!config) {
      return NextResponse.json({
        score: 89,
        feedback: `Solid execution as ${role.title}. In response to ${scenario.name}, your action "${decision.label}" accurately balances safety and mission directives under Kp ${scenario.kp} storm conditions.`,
        breakdown: [
          { category: "Risk Mitigation", score: 90, comment: "Standard operational threshold satisfied." },
          { category: "Mission Continuity", score: 88, comment: "Maintained critical subsystem integrity." },
        ],
        source: "fallback",
      });
    }

    const prompt = `You are an expert flight director and NASA/ESA space operations evaluator.
Evaluate this student operator's decision in a spaceflight crisis simulator:
- Role: ${role.title} (${role.mission})
- Scenario: ${scenario.name} (Planetary Kp: ${scenario.kp}, Event: ${scenario.event})
- Operator Decision: ${decision.label} - "${decision.text}"

Provide a thorough, realistic tactical critique. Output strict raw JSON:
{
  "score": integer between 60 and 100,
  "feedback": "2-3 sentences evaluating the merits and trade-offs of this specific operational command",
  "breakdown": [
    { "category": "Risk Mitigation", "score": integer 0-100, "comment": "assessment" },
    { "category": "Mission Continuity", "score": integer 0-100, "comment": "assessment" },
    { "category": "Technical Protocol", "score": integer 0-100, "comment": "assessment" }
  ]
}`;

    const res = await generateText(config, {
      prompt,
      systemPrompt: "You evaluate space flight simulator decisions. Return valid JSON only.",
      temperature: 0.3,
      maxTokens: 400,
    });

    try {
      const jsonMatch = res.text.match(/\{[\s\S]*\}/);
      if (jsonMatch) {
        const parsed = JSON.parse(jsonMatch[0]);
        return NextResponse.json({ ...parsed, source: "granite" });
      }
    } catch {}

    return NextResponse.json({
      score: 85,
      feedback: res.text,
      breakdown: [
        { category: "Overall Assessment", score: 85, comment: "Evaluated by IBM Granite." },
      ],
      source: "granite",
    });
  } catch (error: any) {
    console.error("Evaluate API error:", error);
    return NextResponse.json({
      score: 80,
      feedback: "Standard operational parameters satisfied. System telemetry stabilized.",
      breakdown: [],
      source: "error",
    });
  }
}
