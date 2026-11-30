/* Globe helpers: where the visitor roughly is (ipwho.is, falling back to the
   browser time zone), live temperatures (Open-Meteo), the copy built from
   them, and the projection that places labels over the cobe 2.x globe.
   Everything here is pure or a plain fetch; components/globe holds the DOM. */

export const ME = {
  city: "Pune",
  tz: "Asia/Kolkata",
  lat: 18.52,
  lon: 73.86,
};

const IP_URL = "https://ipwho.is/";

/* ---------- time zone → coordinates (fallback when the IP lookup fails) ---------- */

const TZ: Record<string, [number, number]> = {
  "Asia/Kolkata": [18.5, 73.9],
  "Asia/Calcutta": [18.5, 73.9],
  "Asia/Dubai": [25.2, 55.3],
  "Asia/Karachi": [24.9, 67.0],
  "Asia/Dhaka": [23.8, 90.4],
  "Asia/Kathmandu": [27.7, 85.3],
  "Asia/Colombo": [6.9, 79.9],
  "Asia/Singapore": [1.35, 103.8],
  "Asia/Kuala_Lumpur": [3.1, 101.7],
  "Asia/Bangkok": [13.8, 100.5],
  "Asia/Jakarta": [-6.2, 106.8],
  "Asia/Shanghai": [31.2, 121.5],
  "Asia/Hong_Kong": [22.3, 114.2],
  "Asia/Tokyo": [35.7, 139.7],
  "Asia/Seoul": [37.6, 127.0],
  "Asia/Manila": [14.6, 121.0],
  "Asia/Riyadh": [24.7, 46.7],
  "Asia/Qatar": [25.3, 51.5],
  "Asia/Jerusalem": [31.8, 35.2],
  "Europe/Istanbul": [41.0, 29.0],
  "Europe/London": [51.5, -0.13],
  "Europe/Dublin": [53.3, -6.3],
  "Europe/Lisbon": [38.7, -9.1],
  "Europe/Paris": [48.9, 2.35],
  "Europe/Berlin": [52.5, 13.4],
  "Europe/Amsterdam": [52.4, 4.9],
  "Europe/Madrid": [40.4, -3.7],
  "Europe/Rome": [41.9, 12.5],
  "Europe/Stockholm": [59.3, 18.1],
  "Europe/Warsaw": [52.2, 21.0],
  "Europe/Zurich": [47.4, 8.5],
  "Europe/Moscow": [55.8, 37.6],
  "Africa/Cairo": [30.0, 31.2],
  "Africa/Lagos": [6.5, 3.4],
  "Africa/Nairobi": [-1.3, 36.8],
  "Africa/Johannesburg": [-26.2, 28.0],
  "America/New_York": [40.7, -74.0],
  "America/Toronto": [43.7, -79.4],
  "America/Chicago": [41.9, -87.6],
  "America/Denver": [39.7, -105.0],
  "America/Los_Angeles": [34.1, -118.2],
  "America/Vancouver": [49.3, -123.1],
  "America/Mexico_City": [19.4, -99.1],
  "America/Sao_Paulo": [-23.6, -46.6],
  "America/Argentina/Buenos_Aires": [-34.6, -58.4],
  "America/Bogota": [4.7, -74.1],
  "Australia/Sydney": [-33.9, 151.2],
  "Australia/Melbourne": [-37.8, 145.0],
  "Australia/Perth": [-31.95, 115.9],
  "Pacific/Auckland": [-36.8, 174.8],
};

const ALIAS: Record<string, string> = {
  "Asia/Katmandu": "Asia/Kathmandu",
  "America/Buenos_Aires": "America/Argentina/Buenos_Aires",
  "Asia/Saigon": "Asia/Bangkok",
  "Asia/Ho_Chi_Minh": "Asia/Bangkok",
  "Asia/Rangoon": "Asia/Bangkok",
  "Asia/Yangon": "Asia/Bangkok",
  "Asia/Taipei": "Asia/Shanghai",
  "Europe/Kiev": "Europe/Warsaw",
  "Europe/Kyiv": "Europe/Warsaw",
  "Europe/Brussels": "Europe/Amsterdam",
  "Europe/Vienna": "Europe/Berlin",
  "Europe/Prague": "Europe/Berlin",
  "Europe/Helsinki": "Europe/Stockholm",
  "Europe/Oslo": "Europe/Stockholm",
  "Europe/Copenhagen": "Europe/Stockholm",
  "Europe/Athens": "Europe/Istanbul",
  "America/Indianapolis": "America/New_York",
  "America/Indiana/Indianapolis": "America/New_York",
  "America/Detroit": "America/New_York",
  "America/Montreal": "America/Toronto",
  "America/Phoenix": "America/Denver",
  "America/Lima": "America/Bogota",
  "America/Santiago": "America/Argentina/Buenos_Aires",
  "Pacific/Honolulu": "America/Los_Angeles",
  "Australia/Brisbane": "Australia/Sydney",
  "Australia/Adelaide": "Australia/Melbourne",
  "Asia/Muscat": "Asia/Dubai",
  "Asia/Kuwait": "Asia/Riyadh",
};

export function visitorTz(): string | null {
  try {
    return Intl.DateTimeFormat().resolvedOptions().timeZone || null;
  } catch {
    return null;
  }
}

/* UTC says nothing about where someone is */
export function usefulTz(tz: string | null): string | null {
  return tz && tz !== "UTC" && tz !== "Etc/UTC" ? tz : null;
}

function tzCoords(tz: string) {
  const c = TZ[tz] ?? TZ[ALIAS[tz] ?? ""];
  return c ? { lat: c[0], lon: c[1] } : null;
}

function offsetMinutes(tz: string, date: Date) {
  const p: Record<string, string> = {};
  for (const x of new Intl.DateTimeFormat("en-US", {
    timeZone: tz,
    hourCycle: "h23",
    year: "numeric",
    month: "numeric",
    day: "numeric",
    hour: "numeric",
    minute: "numeric",
  }).formatToParts(date)) {
    p[x.type] = x.value;
  }
  const asUTC = Date.UTC(
    Number(p.year),
    Number(p.month) - 1,
    Number(p.day),
    Number(p.hour) % 24,
    Number(p.minute),
  );
  return Math.round(
    (asUTC - Math.floor(date.getTime() / 60000) * 60000) / 60000,
  );
}

export function minutesApart(tz: string | null): number | null {
  if (!tz) return null;
  try {
    const now = new Date();
    const m = offsetMinutes(ME.tz, now) - offsetMinutes(tz, now);
    return Number.isFinite(m) ? m : null;
  } catch {
    return null;
  }
}

export function clockIn(tz: string) {
  return new Intl.DateTimeFormat("en-GB", {
    timeZone: tz,
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  }).format(new Date());
}

/* ---------- data ---------- */

export type Located = {
  lat: number;
  lon: number;
  city: string | null;
  source: "ip" | "tz";
};

export type GlobeData = {
  loc: Located | null;
  youTemp: number | null;
  meTemp: number | null;
};

function fin(n: unknown): n is number {
  return typeof n === "number" && Number.isFinite(n);
}

async function getJSON(url: string): Promise<unknown> {
  const r = await fetch(url, { cache: "no-store" });
  if (!r.ok) throw new Error(`http ${r.status}`);
  return r.json();
}

export async function locate(): Promise<Located | null> {
  const tz = usefulTz(visitorTz());
  const fromTz = (): Located | null => {
    const c = tz ? tzCoords(tz) : null;
    return c ? { ...c, city: null, source: "tz" } : null;
  };
  try {
    const j = (await getJSON(IP_URL)) as {
      success?: boolean;
      latitude?: unknown;
      longitude?: unknown;
      city?: unknown;
    };
    if (j?.success !== true || !fin(j.latitude) || !fin(j.longitude)) {
      return fromTz();
    }
    const city =
      typeof j.city === "string" && j.city.trim() ? j.city.trim() : null;
    return { lat: j.latitude, lon: j.longitude, city, source: "ip" };
  } catch {
    return fromTz();
  }
}

export async function weather(lat: number, lon: number) {
  try {
    const j = (await getJSON(
      `https://api.open-meteo.com/v1/forecast?latitude=${lat.toFixed(2)}&longitude=${lon.toFixed(2)}&current=temperature_2m`,
    )) as { current?: { temperature_2m?: unknown } };
    const t = j?.current?.temperature_2m;
    return fin(t) ? Math.round(t) : null;
  } catch {
    return null;
  }
}

/* ---------- copy ---------- */

function gapText(m: number) {
  const a = Math.abs(m);
  const h = Math.floor(a / 60);
  const mm = a % 60;
  return (h ? `${h}h` : "") + (h && mm ? " " : "") + (mm ? `${mm}m` : "");
}

export function globeCopy(s: {
  city: string | null;
  youTemp: number | null;
  meTemp: number | null;
  minutesApart: number | null;
  youTime: string | null;
  meTime: string;
}) {
  const out: string[] = [];
  if (s.city) {
    out.push(
      `You’re near ${s.city}${fin(s.youTemp) ? `, where it’s ${s.youTemp}°C` : ""}.`,
    );
  }
  out.push(
    `I’m in ${ME.city}${fin(s.meTemp) ? `, where it’s ${s.meTemp}°C` : ""}.`,
  );
  if (s.minutesApart === 0) {
    out.push("We’re in the same time zone, so any hour of your day works.");
  } else if (fin(s.minutesApart)) {
    let line = `${gapText(s.minutesApart)} apart`;
    if (!s.city && s.youTime) {
      line = `It’s ${s.youTime} for you and ${s.meTime} for me · ${line}`;
    }
    out.push(`${line}. I keep a few hours to overlap with your day.`);
  } else {
    out.push("I keep a few hours to overlap with your day, wherever you are.");
  }
  return out.join(" ");
}

/* ---------- projection (matches cobe 2.x: rotate Y by phi, then X by theta) ---------- */

function vec(lat: number, lon: number): [number, number, number] {
  const r = (lat * Math.PI) / 180;
  const a = (lon * Math.PI) / 180 - Math.PI;
  const o = Math.cos(r);
  return [-o * Math.cos(a), Math.sin(r), o * Math.sin(a)];
}

export function project(
  lat: number,
  lon: number,
  phi: number,
  theta: number,
  size: number,
) {
  const [x, y, z] = vec(lat, lon);
  const R = size * 0.4;
  const c = size / 2;
  const x1 = x * Math.cos(phi) + z * Math.sin(phi);
  const z1 = -x * Math.sin(phi) + z * Math.cos(phi);
  const y2 = y * Math.cos(theta) - z1 * Math.sin(theta);
  const z2 = y * Math.sin(theta) + z1 * Math.cos(theta);
  return { x: c + R * x1, y: c - R * y2, visible: z2 > 0.05 };
}

/* the phi that turns a place to face the viewer */
export function focusPhi(lat: number, lon: number) {
  const [x, , z] = vec(lat, lon);
  return Math.atan2(-x, z);
}

export function nearMe(p: { lat: number; lon: number } | null) {
  return !!p && Math.abs(p.lat - ME.lat) < 1 && Math.abs(p.lon - ME.lon) < 1;
}
