/* Places on the globe. Placeholder entries from the design; these move to the
   admin-managed database later. */

export type Pin = {
  name: string;
  year: number;
  lat: number;
  lon: number;
  photo: string;
  note: string;
};

const placeholder = "/img/photo-placeholder.webp";

export const pins: Pin[] = [
  {
    name: "Ladakh",
    year: 2024,
    lat: 34.15,
    lon: 77.58,
    photo: "/img/photo-ladakh.webp",
    note: "Rode to Khardung La. Laptop stayed shut for a week.",
  },
  {
    name: "Goa",
    year: 2023,
    lat: 15.49,
    lon: 73.83,
    photo: "/img/photo-goa.webp",
    note: "Shipped a release from a beach shack. Never again.",
  },
  {
    name: "Varanasi",
    year: 2025,
    lat: 25.32,
    lon: 82.97,
    photo: "/img/photo-varanasi.webp",
    note: "Sunrise on the ghats, best photos I have taken.",
  },
  {
    name: "Kerala",
    year: 2025,
    lat: 9.93,
    lon: 76.27,
    photo: placeholder,
    note: "Backwaters, rain and very slow internet.",
  },
  {
    name: "Tokyo",
    year: 2026,
    lat: 35.68,
    lon: 139.69,
    photo: "/img/photo-tokyo.webp",
    note: "Anime pilgrimage. Yes, I went to Akihabara.",
  },
  {
    name: "Bali",
    year: 2024,
    lat: -8.41,
    lon: 115.19,
    photo: placeholder,
    note: "Ran my first half marathon here.",
  },
  {
    name: "Istanbul",
    year: 2023,
    lat: 41.01,
    lon: 28.98,
    photo: placeholder,
    note: "Two continents in one ferry ride.",
  },
  {
    name: "Hampi",
    year: 2022,
    lat: 15.34,
    lon: 76.46,
    photo: placeholder,
    note: "Boulders, ruins and a dead phone battery.",
  },
];
