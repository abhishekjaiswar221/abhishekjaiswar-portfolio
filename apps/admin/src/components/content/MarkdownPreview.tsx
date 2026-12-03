/* A note's body, formatted. Raw HTML in the Markdown is never turned into
   elements, and react-markdown drops addresses such as javascript: ones. */
import { MEDIA_PATH } from "@repo/storage/media";
import Markdown, { type Components } from "react-markdown";
import remarkGfm from "remark-gfm";

const components: Components = {
  /* a new tab, so following a link never loses what is being written */
  a: ({ href, children }) =>
    href?.startsWith("https://") ? (
      <a href={href} target="_blank" rel="noreferrer">
        {children}
      </a>
    ) : (
      /* a page of the site, which the admin does not have */
      <span className="site-link" title={href}>
        {children}
      </span>
    ),
  /* spans, because Markdown puts an image inside a paragraph */
  img: ({ src, alt, title }) => (
    <span className="figure">
      {typeof src === "string" &&
      (src.startsWith("https://") || src.startsWith(MEDIA_PATH)) ? (
        /* any host the writer chooses, so next/image cannot be used */
        // eslint-disable-next-line @next/next/no-img-element
        <img src={src} alt={alt ?? ""} />
      ) : (
        <span className="site-image">
          {alt || "Image without a description"}
          <span>{String(src ?? "")}</span>
        </span>
      )}
      {title && <span className="caption">{title}</span>}
    </span>
  ),
};

export function MarkdownPreview({ source }: { source: string }) {
  if (!source.trim()) {
    return (
      <p className="text-muted-foreground text-sm">
        Nothing written yet. The site shows the summary and says the note is not
        written up.
      </p>
    );
  }
  return (
    <div className="note-preview">
      <Markdown remarkPlugins={[remarkGfm]} components={components}>
        {source}
      </Markdown>
    </div>
  );
}
