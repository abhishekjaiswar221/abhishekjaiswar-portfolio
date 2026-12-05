/* The tab and home-screen icons of both apps: made from the profile picture
   while it shows, otherwise the "aj" files in each app's public/. */
type Avatar = {
  show: "photo" | "initials";
  /* square, since phones cut their own shape and fill clear corners */
  icon?: string;
  /* the same cut to a circle */
  tabIcon?: string;
};

const png = (url: string) => ({ url, type: "image/png", sizes: "192x192" });

export function siteIcons({ show, icon, tabIcon }: Avatar) {
  if (show === "photo" && icon) {
    return { icon: [png(tabIcon ?? icon)], apple: [png(icon)] };
  }
  return {
    icon: [
      { url: "/favicon.ico", sizes: "48x48" },
      { url: "/icon.svg", type: "image/svg+xml", sizes: "any" },
    ],
    apple: [{ url: "/apple-icon.png", type: "image/png", sizes: "180x180" }],
  };
}
