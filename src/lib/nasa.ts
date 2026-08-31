/* ─── NASA API Client ─────────────────────────────────────────────────────── */

const NASA_BASE = "https://api.nasa.gov";

function getNasaKey(): string {
  return process.env.NASA_API_KEY || process.env.NEXT_PUBLIC_NASA_API_KEY || "DEMO_KEY";
}

/* ── Near-Earth Objects (NeoWs) ───────────────────────────────────────────── */

export interface NeoObject {
  id: string;
  name: string;
  diameter_min: number;
  diameter_max: number;
  velocity: number;
  miss_distance_au: number;
  miss_distance_km: number;
  hazardous: boolean;
  close_approach_date: string;
  orbit_class: string;
}

export async function fetchNEOs(date?: string): Promise<NeoObject[]> {
  const today = date || new Date().toISOString().split("T")[0];
  const key = getNasaKey();

  const res = await fetch(
    `${NASA_BASE}/neo/rest/v1/feed?start_date=${today}&end_date=${today}&api_key=${key}`,
    { next: { revalidate: 300 } } // Cache for 5 min
  );

  if (!res.ok) {
    throw new Error(`NASA NeoWs error (${res.status}): ${await res.text()}`);
  }

  const data = await res.json();
  const neos: NeoObject[] = [];

  for (const dateKey of Object.keys(data.near_earth_objects || {})) {
    for (const neo of data.near_earth_objects[dateKey]) {
      const ca = neo.close_approach_data?.[0];
      neos.push({
        id: neo.id,
        name: neo.name.replace(/[()]/g, "").trim(),
        diameter_min: Math.round(neo.estimated_diameter?.meters?.estimated_diameter_min || 0),
        diameter_max: Math.round(neo.estimated_diameter?.meters?.estimated_diameter_max || 0),
        velocity: parseFloat(ca?.relative_velocity?.kilometers_per_second || "0"),
        miss_distance_au: parseFloat(ca?.miss_distance?.astronomical || "0"),
        miss_distance_km: parseFloat(ca?.miss_distance?.kilometers || "0"),
        hazardous: neo.is_potentially_hazardous_asteroid,
        close_approach_date: ca?.close_approach_date || today,
        orbit_class: neo.orbital_data?.orbit_class?.orbit_class_type || "Unknown",
      });
    }
  }

  // Sort hazardous first, then by miss distance
  return neos.sort((a, b) => {
    if (a.hazardous !== b.hazardous) return a.hazardous ? -1 : 1;
    return a.miss_distance_au - b.miss_distance_au;
  });
}

/* ── DONKI — Space Weather Events ─────────────────────────────────────────── */

export interface DonkiEvent {
  id: string;
  type: "CME" | "FLR" | "GST" | "IPS" | "MPC" | "SEP";
  startTime: string;
  classType?: string;
  sourceLocation?: string;
  link?: string;
}

export async function fetchDONKI(lookbackDays = 3): Promise<DonkiEvent[]> {
  const key = getNasaKey();
  const end = new Date().toISOString().split("T")[0];
  const start = new Date(Date.now() - lookbackDays * 86400000).toISOString().split("T")[0];

  const types = [
    { endpoint: "FLR", type: "FLR" as const },
    { endpoint: "CME", type: "CME" as const },
    { endpoint: "GST", type: "GST" as const },
  ];

  const events: DonkiEvent[] = [];

  await Promise.allSettled(
    types.map(async ({ endpoint, type }) => {
      const res = await fetch(
        `${NASA_BASE}/DONKI/${endpoint}?startDate=${start}&endDate=${end}&api_key=${key}`,
        { next: { revalidate: 600 } }
      );
      if (!res.ok) return;
      const data = await res.json();
      if (!Array.isArray(data)) return;

      for (const item of data.slice(0, 10)) {
        events.push({
          id: item.activityID || `${type}-${item.beginTime || item.startTime}`,
          type,
          startTime: item.beginTime || item.startTime || item.gstID,
          classType: item.classType || item.kpIndex?.toString(),
          sourceLocation: item.sourceLocation,
          link: item.link,
        });
      }
    })
  );

  return events.sort(
    (a, b) => new Date(b.startTime).getTime() - new Date(a.startTime).getTime()
  );
}
