import { bookCallHref } from "@/lib/booking";
import { getSettings, getSocials } from "@/lib/data";
import { ContactForm } from "./ContactForm";
import { CopyEmail } from "./CopyEmail";

export async function Contact() {
  const [socials, { site }] = await Promise.all([getSocials(), getSettings()]);

  return (
    <section className="section" id="contact" aria-labelledby="contact-title">
      <div className="wrap">
        <header className="section-head" data-reveal>
          <h2 id="contact-title">
            Tell me about <span className="hl">your idea.</span>
          </h2>
          <p>A few sentences is plenty.</p>
        </header>
        <div className="contact-grid">
          <ContactForm contactEmail={site.contactEmail} />
          <aside className="contact-side" data-reveal data-delay="100">
            {site.contactEmail && (
              <>
                <div className="contact-card">
                  <p className="mono">fastest</p>
                  <a
                    className="btn btn--primary"
                    href={bookCallHref(site.contactEmail)}
                  >
                    Book a 30-min call ↗
                  </a>
                </div>
                <div className="contact-card">
                  <p className="mono">email</p>
                  <CopyEmail email={site.contactEmail} />
                </div>
              </>
            )}
            <ul className="contact-socials">
              {socials.map(({ label, href }) => (
                <li key={href}>
                  <a
                    className="link-mono"
                    href={href}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    {label} ↗
                    <span className="visually-hidden">
                      {" "}
                      (opens in a new tab)
                    </span>
                  </a>
                </li>
              ))}
            </ul>
          </aside>
        </div>
      </div>
    </section>
  );
}
