import { getTestimonials } from "@/lib/data";

export async function Testimonials() {
  const testimonials = await getTestimonials();
  if (testimonials.length === 0) return null;

  return (
    <section
      className="section"
      id="testimonials"
      aria-labelledby="testimonials-title"
    >
      <div className="wrap">
        <header className="section-head" data-reveal>
          <h2 id="testimonials-title">What founders wrote back</h2>
          <p>A few words from founders I&apos;ve built for.</p>
        </header>
        <div className="clip-grid">
          {testimonials.map((t, i) => (
            <figure
              key={t.name}
              className="clipped"
              data-reveal
              data-delay={i ? i * 80 : undefined}
            >
              <blockquote>“{t.quote}”</blockquote>
              <figcaption>
                <b>{t.name}</b>
                <span className="mono">{t.role}</span>
              </figcaption>
            </figure>
          ))}
        </div>
      </div>
    </section>
  );
}
