import type { ReactNode } from "react";

/* The opening of every inner page: one rising headline and a lede. The
   headline is the page's one yellow highlight. */
export function PageHead({
  title,
  lede,
}: {
  title: ReactNode;
  lede: ReactNode;
}) {
  return (
    <section className="page-head">
      <div className="wrap">
        <h1 data-reveal-lines>
          <span className="line">
            <span>{title}</span>
          </span>
        </h1>
        <p className="lede" data-reveal data-delay="200">
          {lede}
        </p>
      </div>
    </section>
  );
}
