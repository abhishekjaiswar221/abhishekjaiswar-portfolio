import { Clock } from "@/components/Clock";
import { getSettings, getSocials } from "@/lib/data";
import { HurdleRunner } from "@/components/game/HurdleRunner";
import { FooterLinks } from "./FooterLinks";

export async function Footer() {
  const [socials, { site }] = await Promise.all([getSocials(), getSettings()]);

  return (
    <footer className="footer">
      <div className="wrap">
        <HurdleRunner />
        <div className="footer-grid">
          <FooterLinks socials={socials} />
          <div className="footer-meta">
            <p className="mono">
              abhishek jaiswar · <Clock />
            </p>
            <p className="mono">
              {site.footerLine && `${site.footerLine} · `}©{" "}
              {new Date().getFullYear()}
            </p>
          </div>
        </div>
      </div>
    </footer>
  );
}
