import { getProducts } from "@/lib/data";

export async function OwnProducts() {
  const products = await getProducts();
  if (products.length === 0) return null;

  return (
    <section className="section" id="products" aria-labelledby="products-title">
      <div className="wrap">
        <header className="section-head" data-reveal>
          <h2 id="products-title">
            Things I <em>started myself</em>
          </h2>
          <p>
            Side projects that turned into products. Some are still running.
          </p>
        </header>
        <ul className="product-grid">
          {products.map((p, i) => (
            <li
              key={p.name}
              className="product ticket-card"
              data-reveal
              data-delay={i ? i * 60 : undefined}
            >
              <span className="mono">{p.years}</span>
              <h3>{p.name}</h3>
              <p>{p.blurb}</p>
              <p
                className={
                  p.status === "live" ? "stamp is-live" : "stamp is-archived"
                }
              >
                {p.status}
              </p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
