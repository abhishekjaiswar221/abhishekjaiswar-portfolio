import { getServices, getSteps } from "@/lib/data";

const delay = (i: number) => (i ? i * 60 : undefined);

export async function Services() {
  const [services, steps] = await Promise.all([getServices(), getSteps()]);
  if (services.length === 0 && steps.length === 0) return null;

  return (
    <section className="section" id="services" aria-labelledby="services-title">
      <div className="wrap">
        <header className="section-head" data-reveal>
          <h2 id="services-title">
            What I can build <em>for you</em>
          </h2>
          <p>Most projects I take on fit one of these four.</p>
        </header>
        {services.length > 0 && (
          <ul className="service-grid">
            {services.map((s, i) => (
              <li
                key={s.title}
                className="service"
                data-reveal
                data-delay={delay(i)}
              >
                <h3>{s.title}</h3>
                <p>{s.text}</p>
              </li>
            ))}
          </ul>
        )}
        {steps.length > 0 && (
          <ol className="steps">
            {steps.map((s, i) => (
              <li
                key={s.title}
                className="step"
                data-reveal
                data-delay={delay(i)}
              >
                <h3>{s.title}</h3>
                <p>{s.text}</p>
              </li>
            ))}
          </ol>
        )}
        <p className="more">
          <a className="link-mono" href="#contact">
            let&apos;s talk about yours →
          </a>
        </p>
      </div>
    </section>
  );
}
