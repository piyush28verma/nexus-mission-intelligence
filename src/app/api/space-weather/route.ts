import { NextRequest, NextResponse } from "next/server";
import { fetchSpaceWeather, generateDemoSpaceWeather } from "@/lib/noaa";
import { isDemoMode } from "@/lib/watsonx";

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const forceDemo = searchParams.get("demo") === "true" || isDemoMode();

  if (forceDemo) {
    return NextResponse.json({
      data: generateDemoSpaceWeather(),
      source: "demo",
    });
  }

  try {
    const data = await fetchSpaceWeather();
    return NextResponse.json({
      data,
      source: "noaa-live",
    });
  } catch (error: any) {
    console.warn("Falling back to demo space weather due to NOAA error:", error.message);
    return NextResponse.json({
      data: generateDemoSpaceWeather(),
      source: "demo-fallback",
      error: error.message,
    });
  }
}
