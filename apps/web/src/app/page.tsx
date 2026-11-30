/* Temporary: a style sheet of the base kit, replaced section by section as the
   home page is ported from design/index.html. */
export default function Home() {
  return (
    <main id="main" className="section">
      <div className="container grid gap-12">
        <header className="section-head">
          <p className="kicker">Field notebook · base kit</p>
          <h1 className="text-2xl">
            Tokens and <span className="hl">base styles</span>, ported.
          </h1>
          <p className="lede">
            Paper, ink, one accent, and a highlighter. Every section of the site
            is built from the pieces on this page.
          </p>
        </header>

        <div className="flex flex-wrap items-center gap-4">
          <a className="btn btn--primary" href="#main">
            Start a project
          </a>
          <a className="btn" href="#main">
            See my work
          </a>
          <a className="link-mono" href="#main">
            read the notes
          </a>
          <a className="link" href="#main">
            plain link
          </a>
        </div>

        <div className="flex flex-wrap items-center gap-6">
          <span className="stamp">shipped</span>
          <span className="stamp is-live">live</span>
          <span className="stamp is-archived">archived</span>
          <span className="ticket">
            <span className="eq" aria-hidden="true">
              <b />
              <b />
              <b />
              <b />
            </span>
            <span>
              <b>now playing</b>
            </span>
            <span className="sep">/</span>
            <span>
              <span className="dot" /> available
            </span>
          </span>
        </div>

        <div className="grid gap-6 sm:grid-cols-2">
          <div className="paper-card taped p-6">
            <h3 className="text-lg">Paper card</h3>
            <p className="text-ink-2 mt-2">
              Taped to the page, with the soft paper shadow.
            </p>
          </div>
          <div className="bg-paper-2 border-line shadow-float rounded-md border p-6">
            <h3 className="text-lg">Tailwind utilities</h3>
            <p className="mono mt-2">bg-paper-2 · border-line · shadow-float</p>
          </div>
        </div>
      </div>
    </main>
  );
}
