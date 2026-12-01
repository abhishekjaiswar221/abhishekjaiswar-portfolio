/* What the preview turns a note's Markdown into */
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, test } from "vitest";
import { MarkdownPreview } from "../src/components/content/MarkdownPreview";

const render = (source: string) =>
  renderToStaticMarkup(createElement(MarkdownPreview, { source }));

describe("the preview", () => {
  test("formats headings, tables and code", () => {
    const html = render(
      "## Title\n\n| a |\n| - |\n| 1 |\n\n```ts\nlet a;\n```",
    );

    expect(html).toContain("<h2>Title</h2>");
    expect(html).toContain("<table>");
    expect(html).toContain("<pre><code");
  });

  test("never runs what is typed", () => {
    const html = render(
      '<script>alert(1)</script>\n\n<img src=x onerror="alert(1)">\n\n[a](javascript:alert(1))',
    );

    expect(html).not.toMatch(/<script|onerror="|javascript:/);
  });

  test("opens outside links in a new tab and leaves site links inert", () => {
    const html = render("[out](https://example.com) [in](/projects)");

    expect(html).toContain(
      '<a href="https://example.com" target="_blank" rel="noreferrer">out</a>',
    );
    expect(html).not.toContain('<a href="/projects"');
  });

  test("shows a caption, and names a picture it cannot load", () => {
    const html = render('![A board](/img/board.webp "The board.")');

    expect(html).not.toContain("<img");
    expect(html).toContain("/img/board.webp");
    expect(html).toContain('<span class="caption">The board.</span>');
    expect(render("![x](https://example.com/x.webp)")).toContain(
      '<img src="https://example.com/x.webp" alt="x"/>',
    );
  });

  test("says so when there is nothing yet", () => {
    expect(render("  \n")).toContain("Nothing written yet.");
  });
});
