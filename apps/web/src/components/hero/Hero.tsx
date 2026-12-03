import Link from "next/link";
import { Ticket } from "@/components/Ticket";
import { getSettings } from "@/lib/data";
import { playable } from "@/lib/track";

export async function Hero() {
  const { hero, listening } = await getSettings();

  return (
    <section className="fn-hero" id="hero" aria-labelledby="hero-title">
      <div className="wrap">
        <div className="hero-copy">
          <p className="stamp" data-reveal>
            {hero.status}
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
            {hero.lede}
          </p>
          <div className="hero-ctas" data-reveal data-delay="450">
            <a className="btn btn--primary" href="#contact">
              Let&apos;s build yours
            </a>
            <Link className="link-mono" href="/notes">
              read the notebook →
            </Link>
          </div>
          <Ticket
            items={hero.ticket}
            track={playable(listening)}
            data-reveal
            data-delay="600"
          />
        </div>
      </div>
    </section>
  );
}
