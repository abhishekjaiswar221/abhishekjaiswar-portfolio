/* Products started on the side. Placeholder entries from the design; these move
   to the admin-managed database later. */

export type Product = {
  name: string;
  years: string;
  blurb: string;
  status: "live" | "archived";
};

export const products: Product[] = [
  {
    name: "Placeholder Kit",
    years: "2025 → now",
    blurb: "A UI kit for invoices and dashboards in Indian SaaS.",
    status: "live",
  },
  {
    name: "Quick Quote",
    years: "2024 → now",
    blurb: "Fixed-price estimates in ₹ for freelancers.",
    status: "live",
  },
  {
    name: "Split Kar",
    years: "2023 → now",
    blurb: "Shared expenses for flatmates, settled over UPI.",
    status: "live",
  },
  {
    name: "The Annapurna's",
    years: "2021 → 2022",
    blurb: "Restaurant ordering. My first real build.",
    status: "archived",
  },
];
