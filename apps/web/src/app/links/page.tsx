import type { Metadata } from "next";
import Link from "next/link";
import { SiteImage } from "@/components/SiteImage";
import { Ticket } from "@/components/Ticket";
import { getLinkRows, getSettings, getSocials } from "@/lib/data";
import type { LinkRow } from "@/lib/data/types";
import { canonical } from "@/lib/seo";
import { shareImages } from "@/lib/share-image";

const description =
  "Everything in one place: portfolio, work with me, notes, products, GitHub and what I code to.";

export const metadata: Metadata = {
  title: "Links",
  description,
  alternates: canonical("/links"),
  openGraph: {
    title: "Links · Abhishek Jaiswar",
    description,
    images: shareImages,
  },
};

function Row({ row }: { row: LinkRow }) {
  const body = (
    <>
      <span>
        <span className="link-title">{row.title}</span>
        <span className="link-sub">{row.sub}</span>
      </span>
      <span className="link-arrow" aria-hidden="true">
        →
      </span>
    </>
  );
  if (row.href.startsWith("https://")) {
    return (
      <a className="link-row" href={row.href} target="_blank" rel="noopener">
        {body}
        <span className="visually-hidden"> (opens in a new tab)</span>
      </a>
    );
  }
  return (
    <Link
      className="link-row"
      href={row.href as Exclude<LinkRow["href"], `https://${string}`>}
    >
      {body}
    </Link>
  );
}

export default async function LinksPage() {
  const [linkRows, socials, { hero, site, listening, avatar }] =
    await Promise.all([getLinkRows(), getSocials(), getSettings()]);
  const photo = avatar.show === "photo" ? avatar.photo : undefined;
  /* the card shows what's playing and what's on; the run stays on the home page */
  const ticket = hero.ticket.filter((item) => !item.homeOnly);
  /* GitHub has a row above; the rest sit in the small row below */
  const linkSocials = [
    ...socials.filter((s) => s.label !== "GitHub"),
    ...(site.contactEmail
      ? [{ label: "Email", href: `mailto:${site.contactEmail}` }]
      : []),
  ];

  return (
    <section className="links-page" aria-labelledby="links-title">
      <div className="wrap links-col">
        <div className="links-card" data-reveal>
          {/* the name is the heading below, so neither needs reading out */}
          <span className="links-avatar" aria-hidden="true">
            {photo ? (
              <SiteImage src={photo} alt="" width={176} height={176} priority />
            ) : (
              "aj"
            )}
          </span>
          <h1 id="links-title">Abhishek Jaiswar</h1>
          {site.linksBio && <p>{site.linksBio}</p>}
          <Ticket items={ticket} listening={listening} />
        </div>
        <ul className="link-list">
          {linkRows.map((row, i) => (
            <li
              key={`${row.title} ${row.href}`}
              data-reveal
              data-delay={String(i * 40)}
            >
              <Row row={row} />
            </li>
          ))}
        </ul>
        <ul className="links-socials">
          {linkSocials.map((s) => (
            <li key={s.label}>
              {s.href.startsWith("mailto:") ? (
                <a className="link-mono" href={s.href}>
                  {s.label}
                </a>
              ) : (
                <a
                  className="link-mono"
                  href={s.href}
                  target="_blank"
                  rel="noopener"
                >
                  {s.label}
                  <span className="visually-hidden"> (opens in a new tab)</span>
                </a>
              )}
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
