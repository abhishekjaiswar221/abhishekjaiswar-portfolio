/* A note's body, from the Markdown written in the admin. It renders on the
   server, so none of this reaches the browser. Raw HTML in the Markdown is never
   turned into elements, and react-markdown drops addresses such as javascript:
   ones. */
import type { Route } from "next";
import Link from "next/link";
import { Fragment } from "react";
import Markdown, { type Components, type ExtraProps } from "react-markdown";
import remarkGfm from "remark-gfm";
import { SiteImage } from "@/components/SiteImage";
import { createTokenizer } from "@/lib/highlight";

type Node = NonNullable<ExtraProps["node"]>;
type Child = Node["children"][number];

const textOf = (node: Child | Node): string =>
  node.type === "text"
    ? node.value
    : "children" in node
      ? node.children.map(textOf).join("")
      : "";

const isElement = (node: Child, tag: string): node is Node =>
  node.type === "element" && node.tagName === tag;

/* the image of a paragraph that holds nothing else */
function loneImage(node: Node | undefined) {
  const [only, ...more] = node?.children ?? [];
  return only && more.length === 0 && isElement(only, "img") ? only : null;
}

/* an image on a line of its own, taped to the page; its Markdown title is the
   caption */
function Figure({ image }: { image: Node }) {
  const { src, alt, title } = image.properties;
  return (
    <figure>
      <div className="ph taped">
        <SiteImage
          src={String(src ?? "")}
          alt={String(alt ?? "")}
          width={640}
          height={400}
        />
      </div>
      {title ? <figcaption className="mono">{String(title)}</figcaption> : null}
    </figure>
  );
}

const components: Components = {
  /* the page's title is the only h1 */
  h1: ({ children }) => <h2>{children}</h2>,
  p: ({ node, children }) => {
    const image = loneImage(node);
    return image ? <Figure image={image} /> : <p>{children}</p>;
  },
  /* an image in the middle of a sentence */
  img: ({ src, alt }) =>
    typeof src === "string" && src ? (
      <SiteImage src={src} alt={alt ?? ""} width={640} height={400} />
    ) : null,
  a: ({ href, children }) => {
    if (!href) return <span>{children}</span>;
    if (href.startsWith("/") && !href.startsWith("//")) {
      return (
        <Link className="link" href={href as Route}>
          {children}
        </Link>
      );
    }
    /* an address within the page, such as a footnote's, or a mail link */
    if (!/^https?:\/\//.test(href)) {
      return (
        <a className="link" href={href}>
          {children}
        </a>
      );
    }
    return (
      <a className="link" href={href} target="_blank" rel="noopener">
        {children}
        <span className="visually-hidden"> (opens in a new tab)</span>
      </a>
    );
  },
  table: ({ children }) => (
    <div className="prose-table" tabIndex={0} role="group" aria-label="Table">
      <table>{children}</table>
    </div>
  ),
};

export async function NoteBody({ source }: { source: string }) {
  const tokenize = await createTokenizer();

  /* a fenced block: ```ts, with an optional name after the language */
  const pre: Components["pre"] = ({ node }) => {
    const code = node?.children.find((child) => isElement(child, "code"));
    if (!code || !isElement(code, "code")) return null;
    const classes = code.properties.className;
    const language = (Array.isArray(classes) ? classes : [])
      .map(String)
      .find((name) => name.startsWith("language-"))
      ?.slice("language-".length);
    const name = (code.data as { meta?: string } | undefined)?.meta;
    const lines = tokenize(textOf(code).replace(/\n$/, ""), language ?? "text");
    return (
      <pre
        tabIndex={0}
        aria-label={name ? `Code sample: ${name}` : "Code sample"}
      >
        <code>
          {lines.map((tokens, i) => (
            <Fragment key={i}>
              {i > 0 && "\n"}
              {tokens.map((token, j) => (
                <span key={j} style={{ color: token.color }}>
                  {token.content}
                </span>
              ))}
            </Fragment>
          ))}
        </code>
      </pre>
    );
  };

  return (
    <Markdown remarkPlugins={[remarkGfm]} components={{ ...components, pre }}>
      {source}
    </Markdown>
  );
}
