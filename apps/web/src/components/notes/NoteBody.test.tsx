import { readFileSync } from "node:fs";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { NoteBody } from "./NoteBody";

const render = async (source: string) =>
  renderToStaticMarkup(await NoteBody({ source }));

/* what a reader sees, without the colouring */
const textOf = (html: string) =>
  html
    .replace(/<[^>]+>/g, "")
    .replaceAll("&#x27;", "'")
    .replaceAll("&quot;", '"');

describe("NoteBody", () => {
  it("renders the seeded note as the design wrote it", async () => {
    const html = await render(
      readFileSync(
        new URL(
          "../../../scripts/notes/what-i-ask-founders.md",
          import.meta.url,
        ),
        "utf8",
      ).replace(/\r\n/g, "\n"),
    );
    expect(html).toContain("<h2>Who uses it on day one?</h2>");
    expect(html).toContain("<blockquote>");
    expect(html).toContain('<pre tabindex="0" aria-label="Code sample">');
    expect(textOf(html)).toContain(
      "export const later = ['payments', 'reports', 'multi-clinic'];",
    );
    expect(html).toMatch(/<figure><div class="ph taped"><img /);
    expect(html).toContain(
      '<figcaption class="mono">The scope board for OpsDesk after the first call.</figcaption>',
    );
    expect(html).not.toMatch(/<p><figure/);
  });

  it("colours a known language and leaves an unknown one plain", async () => {
    const colours = (html: string) =>
      new Set(html.match(/color:#[0-9A-Fa-f]+/g)).size;
    const known = await render("```ts scope.ts\nconst a = 'b';\n```");
    expect(known).toContain('aria-label="Code sample: scope.ts"');
    expect(colours(known)).toBeGreaterThan(1);
    const unknown = await render("```nonsense\nconst a = 'b';\n```");
    expect(colours(unknown)).toBeLessThanOrEqual(1);
    expect(textOf(unknown)).toBe("const a = 'b';");
  });

  it("never turns raw HTML or a script address into markup", async () => {
    const html = await render(
      '<script>alert(1)</script>\n\n<img src=x onerror="alert(1)">\n\n[go](javascript:alert(1))',
    );
    expect(html).not.toContain("<script");
    expect(html).not.toContain("<img");
    expect(html).not.toContain("javascript:");
  });

  it("opens only other sites in a new tab", async () => {
    const html = await render(
      "[out](https://example.com) [in](/notes) [mail](mailto:a@example.com)",
    );
    expect(html.match(/target="_blank"/g)).toHaveLength(1);
    expect(html).toContain('href="/notes"');
  });

  it("keeps the page to one h1", async () => {
    expect(await render("# Title")).toBe("<h2>Title</h2>");
  });
});
