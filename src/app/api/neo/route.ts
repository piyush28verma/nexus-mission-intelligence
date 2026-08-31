import { NextRequest, NextResponse } from "next/server";
import { fetchNEOs, fetchDONKI } from "@/lib/nasa";
import { isDemoMode } from "@/lib/watsonx";

const DEMO_NEOS = [
  { id: "1", name: "2024 YR14", diameter_min: 45, diameter_max: 100, velocity: 18.2, miss_distance_au: 0.0024, miss_distance_km: 359000, hazardous: true, close_approach_date: "Today", orbit_class: "Apollo" },
  { id: "2", name: "99942 Apophis", diameter_min: 340, diameter_max: 370, velocity: 30.7, miss_distance_au: 0.0002, miss_distance_km: 31000, hazardous: true, close_approach_date: "2029-04-13", orbit_class: "Aten" },
  { id: "3", name: "101955 Bennu", diameter_min: 490, diameter_max: 510, velocity: 27.8, miss_distance_au: 0.0051, miss_distance_km: 763000, hazardous: true, close_approach_date: "2026-09-25", orbit_class: "Apollo" },
  { id: "4", name: "2023 DW", diameter_min: 40, diameter_max: 90, velocity: 24.6, miss_distance_au: 0.0123, miss_distance_km: 1840000, hazardous: false, close_approach_date: "Today", orbit_class: "Aten" },
  { id: "5", name: "2024 BX1", diameter_min: 2, diameter_max: 4, velocity: 15.2, miss_distance_au: 0.0001, miss_distance_km: 15000, hazardous: false, close_approach_date: "Today", orbit_class: "Apollo" },
  { id: "6", name: "65803 Didymos", diameter_min: 780, diameter_max: 820, velocity: 23.4, miss_distance_au: 0.0456, miss_distance_km: 6820000, hazardous: false, close_approach_date: "Today", orbit_class: "Amor" },
];

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const forceDemo = searchParams.get("demo") === "true" || isDemoMode();

  if (forceDemo) {
    return NextResponse.json({
      neos: DEMO_NEOS,
      source: "demo",
      timestamp: new Date().toISOString(),
    });
  }

  try {
    const [neos, events] = await Promise.allSettled([
      fetchNEOs(),
      fetchDONKI(3),
    ]);

    const neoList = neos.status === "fulfilled" && neos.value.length > 0 ? neos.value : DEMO_NEOS;
    const donkiEvents = events.status === "fulfilled" ? events.value : [];

    return NextResponse.json({
      neos: neoList,
      donkiEvents,
      source: neos.status === "fulfilled" ? "nasa-live" : "demo-fallback",
      timestamp: new Date().toISOString(),
    });
  } catch (error: any) {
    console.warn("Falling back to demo NEOs:", error.message);
    return NextResponse.json({
      neos: DEMO_NEOS,
      source: "demo-fallback",
      error: error.message,
    });
  }
}
