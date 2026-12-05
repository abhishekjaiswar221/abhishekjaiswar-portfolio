import { siteIcons } from "@repo/storage/icons";
import type { Metadata, Viewport } from "next";
import { Bricolage_Grotesque, DM_Mono } from "next/font/google";
import { CommandMenu } from "@/components/cmdk/CommandMenu";
import { JsonLd } from "@/components/JsonLd";
import { Footer } from "@/components/footer/Footer";
import { Motion } from "@/components/Motion";
import { Nav } from "@/components/nav/Nav";
import { NowPlaying } from "@/components/player/NowPlaying";
import { getSettings, getSocials } from "@/lib/data";
import { SITE_DESCRIPTION, SITE_NAME } from "@/lib/seo";
import { identity } from "@/lib/structured-data";
import { shareImages } from "@/lib/share-image";
import { siteUrl } from "@/lib/site-url";
import "./globals.css";

const bricolage = Bricolage_Grotesque({
  variable: "--font-bricolage",
  subsets: ["latin"],
  axes: ["opsz"],
});

const dmMono = DM_Mono({
  variable: "--font-dm-mono",
  subsets: ["latin"],
  weight: ["400", "500"],
});

const metadata: Metadata = {
  metadataBase: siteUrl(),
  title: {
    default:
      "Abhishek Jaiswar · I make real products for people with big ideas",
    template: "%s · Abhishek Jaiswar",
  },
  description: SITE_DESCRIPTION,
  openGraph: {
    type: "website",
    siteName: SITE_NAME,
    images: shareImages,
  },
  twitter: { card: "summary_large_image", images: shareImages },
};

/* the icons follow the profile picture, which is set in the admin */
export async function generateMetadata(): Promise<Metadata> {
  const { avatar } = await getSettings();
  return { ...metadata, icons: siteIcons(avatar) };
}

export const viewport: Viewport = {
  themeColor: "#EFEBE3",
};

/* Runs while the HTML is parsed, before first paint:
   - `js` turns on the reveal start states; it is dropped after 2.5s unless the
     reveal code marks the page `motion-ready`, so content never stays hidden.
   - `reduced-motion` mirrors the OS setting for CSS that keys off it.
   - the saved theme (fn-theme) is applied so dark mode never flashes light. */
const headScript = `(function(){var d=document.documentElement;d.classList.add("js");setTimeout(function(){if(!d.classList.contains("motion-ready"))d.classList.remove("js")},2500);try{if(matchMedia("(prefers-reduced-motion: reduce)").matches)d.classList.add("reduced-motion")}catch(e){}try{if(localStorage.getItem("fn-theme")==="dark")d.setAttribute("data-theme","dark")}catch(e){}})()`;

export default async function RootLayout({ children }: LayoutProps<"/">) {
  const [socials, { site }] = await Promise.all([getSocials(), getSettings()]);
  const address = siteUrl();

  return (
    <html
      lang="en"
      data-scroll-behavior="smooth"
      className={`${bricolage.variable} ${dmMono.variable}`}
      suppressHydrationWarning
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: headScript }} />
      </head>
      <body>
        <a className="skip-link" href="#main">
          Skip to content
        </a>
        <JsonLd data={address && identity(address, socials)} />
        <Nav />
        <main id="main">{children}</main>
        <Footer />
        <Motion />
        <NowPlaying />
        <CommandMenu socials={socials} contactEmail={site.contactEmail} />
      </body>
    </html>
  );
}
