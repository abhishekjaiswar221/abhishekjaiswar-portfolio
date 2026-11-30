import Link from "next/link";
import { Fragment } from "react";
import { heroLede, heroStatus, heroTicket } from "@/content/home";

export function Hero() {
  return (
    <section className="fn-hero" id="hero" aria-labelledby="hero-title">
      <div className="wrap">
        <div className="hero-copy">
          <p className="stamp" data-reveal>
            {heroStatus}
          </p>
          <h1 id="hero-title" data-reveal-lines>
            <span className="line">
              <span>
                I make <span className="hl">real products</span> for
              </span>
            </span>{" "}
            <span className="line">
              <span>
                people with <em>big ideas.</em>
              </span>
            </span>
          </h1>
          <p className="lede" data-reveal data-delay="300">
            {heroLede}
          </p>
          <div className="hero-ctas" data-reveal data-delay="450">
            <a className="btn btn--primary" href="#contact">
              Let&apos;s build yours
            </a>
            <Link className="link-mono" href="/notes">
              read the notebook →
            </Link>
          </div>
          <p className="ticket" data-reveal data-delay="600">
            <span className="eq" aria-hidden="true">
              <b />
              <b />
              <b />
              <b />
            </span>
            {heroTicket.map((item, i) => (
              <Fragment key={item.label}>
                {i > 0 && (
                  <span className="sep" aria-hidden="true">
                    /
                  </span>
                )}
                <span>
                  {item.label} · <b>{item.value}</b>
                  {item.after && ` ${item.after}`}
                </span>
              </Fragment>
            ))}
          </p>
        </div>
      </div>
    </section>
  );
}
