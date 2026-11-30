/* Life away from the desk. Placeholder entries from the design; these move to
   the admin-managed database later (the run week could come from Strava). */

export type Photo = { src: string; alt: string; caption: string };

export const photos: Photo[] = [
  {
    src: "/img/photo-ladakh.webp",
    alt: "Mountains in Ladakh",
    caption: "ladakh · 2024",
  },
  {
    src: "/img/photo-goa.webp",
    alt: "Sunset on a beach in Goa",
    caption: "goa · 2023",
  },
  {
    src: "/img/photo-tokyo.webp",
    alt: "Tokyo skyline at night",
    caption: "tokyo · 2026",
  },
  {
    src: "/img/photo-varanasi.webp",
    alt: "Ghats in Varanasi at sunrise (placeholder)",
    caption: "varanasi · 2025",
  },
];

export const watching: { title: string; note: string }[] = [
  { title: "Frieren: Beyond Journey's End", note: "ep 22 / 28" },
  { title: "Vinland Saga", note: "rewatch" },
  { title: "Perfect Days", note: "film · loved it" },
];

/* kilometres run each day, Monday first; 0 is a rest day */
export const runWeek = {
  km: [5, 0, 6, 0, 3, 0, 7],
  pace: "5:42 /km",
};

export const listening = { track: "Aruarian Dance", artist: "Nujabes" };
