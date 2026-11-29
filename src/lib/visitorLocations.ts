/**
 * City-level visitor locations, shared only with the visitor's consent.
 * Stored in the "portfolio" Supabase project, table public.visitor_locations.
 * Visitors can only add a row; the public can only read per-city totals.
 */
const SUPABASE_URL = "https://fnyqiuduazokarwvfihi.supabase.co";
// Publishable key: safe to ship in the browser, access is limited by database policies.
const SUPABASE_KEY = "sb_publishable_xpHldB-xCil5kpdFBLNPCg_R4nmTbnv";

const headers = {
  apikey: SUPABASE_KEY,
  "Content-Type": "application/json",
};

export interface PlaceCount {
  city: string;
  region: string | null;
  country: string;
  visits: number;
}

/** Turn coordinates into a city name. Coordinates are rounded (~1 km) and never stored. */
async function cityFromCoords(lat: number, lon: number) {
  const url =
    "https://api.bigdatacloud.net/data/reverse-geocode-client" +
    `?latitude=${lat.toFixed(2)}&longitude=${lon.toFixed(2)}&localityLanguage=en`;
  const r = await fetch(url);
  if (!r.ok) throw new Error(String(r.status));
  const d = (await r.json()) as {
    city?: string;
    locality?: string;
    principalSubdivision?: string;
    countryName?: string;
  };
  const city = (d.city || d.locality || "").trim();
  const country = (d.countryName || "").trim();
  if (!city || !country) throw new Error("no city");
  return {
    city: city.slice(0, 80),
    region: (d.principalSubdivision || "").trim().slice(0, 80) || null,
    country: country.slice(0, 80),
  };
}

function getPosition(): Promise<GeolocationPosition> {
  return new Promise((resolve, reject) =>
    navigator.geolocation.getCurrentPosition(resolve, reject, {
      enableHighAccuracy: false,
      timeout: 15000,
      maximumAge: 60 * 60 * 1000,
    }),
  );
}

/** Ask the browser for the location, then save only the city. */
export async function shareCity() {
  const pos = await getPosition();
  const place = await cityFromCoords(pos.coords.latitude, pos.coords.longitude);
  const r = await fetch(`${SUPABASE_URL}/rest/v1/visitor_locations`, {
    method: "POST",
    headers: { ...headers, Prefer: "return=minimal" },
    body: JSON.stringify(place),
  });
  if (!r.ok) throw new Error(String(r.status));
  return place;
}

/** Top places by number of visitors who shared their city. */
export async function fetchTopPlaces(): Promise<PlaceCount[]> {
  const r = await fetch(`${SUPABASE_URL}/rest/v1/rpc/visitor_location_counts`, {
    method: "POST",
    headers,
    body: "{}",
  });
  if (!r.ok) throw new Error(String(r.status));
  return (await r.json()) as PlaceCount[];
}
