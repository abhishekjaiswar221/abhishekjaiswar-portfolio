import { siteIcons } from "@repo/storage/icons";
import type { Metadata } from "next";
import { Bricolage_Grotesque } from "next/font/google";
import { connection } from "next/server";
import { getAvatar } from "@/lib/profile";
import { themeScript } from "@/lib/theme";
import "./globals.css";

/* the same typeface as the site */
const bricolage = Bricolage_Grotesque({
  variable: "--font-bricolage",
  subsets: ["latin"],
  axes: ["opsz"],
});

const metadata: Metadata = {
  title: { default: "Admin · abhishek jaiswar", template: "%s · Admin" },
  robots: { index: false, follow: false },
};

/* the icons follow the profile picture; a build has no database to ask */
export async function generateMetadata(): Promise<Metadata> {
  await connection();
  return { ...metadata, icons: siteIcons(await getAvatar()) };
}

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={bricolage.variable} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
      </head>
      <body className="antialiased">{children}</body>
    </html>
  );
}
