import { Clock } from "@/components/Clock";
import { footerLine, socials } from "@/content/site";
import { HurdleRunner } from "@/components/game/HurdleRunner";
import { FooterLinks } from "./FooterLinks";

export function Footer() {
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
              {footerLine} · © {new Date().getFullYear()}
            </p>
          </div>
        </div>
      </div>
    </footer>
  );
}
