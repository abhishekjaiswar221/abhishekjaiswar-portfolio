import { getStack } from "@/lib/data";
import { StackTile } from "./StackTile";

export async function Stack() {
  const stack = await getStack();
  if (stack.length === 0) return null;

  return (
    <section className="section" id="stack" aria-labelledby="stack-title">
      <div className="wrap">
        <header className="section-head" data-reveal>
          <h2 id="stack-title">What I build with</h2>
          <p>Hover or tap an icon for its name.</p>
        </header>
        <div className="stack-groups">
          {stack.map((group, i) => (
            <div
              key={group.label}
              data-reveal
              data-delay={i ? i * 80 : undefined}
            >
              <h3 className="mono stack-label">{group.label}</h3>
              <ul className="stack-grid">
                {group.tools.map((tool) => (
                  <StackTile key={tool.name} tool={tool} />
                ))}
              </ul>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
