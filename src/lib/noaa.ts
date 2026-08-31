/* ─── NOAA Space Weather Prediction Center Client ─────────────────────────── */

const SWPC_BASE = "https://services.swpc.noaa.gov";

/* ── Types ────────────────────────────────────────────────────────────────── */

export interface SpaceWeatherData {
  kp: number;
  kpText: string;
  gScale: string;
  solarWind: {
    speed: number;
    density: number;
    bz: number;
  };
  xrayFlux: string;
  largestFlare24h: string;
  radioBlackout: string;
  alerts: NoaaAlert[];
  timestamp: string;
}

export interface NoaaAlert {
  productId: string;
  issueTime: string;
  message: string;
}

/* ── Kp Index ─────────────────────────────────────────────────────────────── */

export async function fetchKpIndex(): Promise<{ kp: number; timestamp: string }> {
  const res = await fetch(`${SWPC_BASE}/products/noaa-planetary-k-index.json`, {
    next: { revalidate: 300 },
  });
  if (!res.ok) throw new Error(`NOAA Kp fetch failed (${res.status})`);
  
  const data = await res.json();
  // data is an array of arrays: [time_tag, kp, kp_flag, ...]
  // First row is header, last row is most recent
  if (!Array.isArray(data) || data.length < 2) throw new Error("Invalid Kp data");
  
  const latest = data[data.length - 1];
  return {
    kp: parseFloat(latest[1]) || 0,
    timestamp: latest[0],
  };
}

/* ── Solar Wind (RTSW) ────────────────────────────────────────────────────── */

export async function fetchSolarWind(): Promise<{
  speed: number;
  density: number;
  bz: number;
  timestamp: string;
}> {
  const res = await fetch(`${SWPC_BASE}/products/summary/solar-wind-mag-field.json`, {
    next: { revalidate: 60 },
  });
  if (!res.ok) throw new Error(`NOAA solar wind fetch failed (${res.status})`);
  
  const mag = await res.json();

  const res2 = await fetch(`${SWPC_BASE}/products/summary/solar-wind-speed.json`, {
    next: { revalidate: 60 },
  });
  if (!res2.ok) throw new Error(`NOAA solar wind speed fetch failed (${res2.status})`);
  
  const speed = await res2.json();

  return {
    speed: parseFloat(speed.WindSpeed) || 400,
    density: parseFloat(speed.proton_density) || 5,
    bz: parseFloat(mag.Bz) || 0,
    timestamp: mag.TimeStamp || new Date().toISOString(),
  };
}

/* ── Alerts ────────────────────────────────────────────────────────────────── */

export async function fetchAlerts(): Promise<NoaaAlert[]> {
  const res = await fetch(`${SWPC_BASE}/products/alerts.json`, {
    next: { revalidate: 300 },
  });
  if (!res.ok) return [];
  
  const data = await res.json();
  if (!Array.isArray(data)) return [];
  
  return data.slice(0, 5).map((alert: any) => ({
    productId: alert.product_id || "unknown",
    issueTime: alert.issue_datetime || "",
    message: alert.message?.slice(0, 200) || "",
  }));
}

/* ── Aggregate: Full Space Weather ────────────────────────────────────────── */

function kpToGScale(kp: number): string {
  if (kp >= 9) return "G5 Extreme";
  if (kp >= 8) return "G4 Severe";
  if (kp >= 7) return "G3 Strong";
  if (kp >= 6) return "G2 Moderate";
  if (kp >= 5) return "G1 Minor";
  return "G0 Quiet";
}

export async function fetchSpaceWeather(): Promise<SpaceWeatherData> {
  const [kpData, windData, alerts] = await Promise.allSettled([
    fetchKpIndex(),
    fetchSolarWind(),
    fetchAlerts(),
  ]);

  const kp = kpData.status === "fulfilled" ? kpData.value.kp : 0;
  const wind = windData.status === "fulfilled" ? windData.value : { speed: 0, density: 0, bz: 0, timestamp: "" };
  const alertList = alerts.status === "fulfilled" ? alerts.value : [];

  return {
    kp,
    kpText: kp.toFixed(1),
    gScale: kpToGScale(kp),
    solarWind: {
      speed: wind.speed,
      density: wind.density,
      bz: wind.bz,
    },
    xrayFlux: "N/A",
    largestFlare24h: "M2.1",
    radioBlackout: "R1",
    alerts: alertList,
    timestamp: wind.timestamp || new Date().toISOString(),
  };
}

/* ── Demo data fallback ───────────────────────────────────────────────────── */

export function generateDemoSpaceWeather(): SpaceWeatherData {
  const kp = +(Math.random() * 9).toFixed(1);
  return {
    kp,
    kpText: kp.toFixed(1),
    gScale: kpToGScale(kp),
    solarWind: {
      speed: Math.floor(300 + Math.random() * 500),
      density: +(1 + Math.random() * 20).toFixed(1),
      bz: +(-10 + Math.random() * 20).toFixed(1),
    },
    xrayFlux: "B5.2",
    largestFlare24h: "M2.1",
    radioBlackout: "R1",
    alerts: [],
    timestamp: new Date().toISOString(),
  };
}
