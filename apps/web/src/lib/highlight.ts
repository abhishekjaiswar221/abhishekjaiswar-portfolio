/* Code colouring for note bodies, done on the server. It uses Shiki's JavaScript
   regex engine, because Cloudflare Workers cannot build the default WebAssembly
   one at run time, and loads only these languages to keep the Worker small. */
import css from "@shikijs/langs/css";
import diff from "@shikijs/langs/diff";
import html from "@shikijs/langs/html";
import java from "@shikijs/langs/java";
import javascript from "@shikijs/langs/javascript";
import json from "@shikijs/langs/json";
import python from "@shikijs/langs/python";
import shellscript from "@shikijs/langs/shellscript";
import sql from "@shikijs/langs/sql";
import tsx from "@shikijs/langs/tsx";
import typescript from "@shikijs/langs/typescript";
import yaml from "@shikijs/langs/yaml";
import theme from "@shikijs/themes/github-dark-default";
import { createHighlighterCore } from "shiki/core";
import { createJavaScriptRegexEngine } from "shiki/engine/javascript";

let loading: ReturnType<typeof createHighlighterCore> | undefined;

const load = () =>
  (loading ??= createHighlighterCore({
    themes: [theme],
    langs: [
      css,
      diff,
      html,
      java,
      javascript,
      json,
      python,
      shellscript,
      sql,
      tsx,
      typescript,
      yaml,
    ],
    engine: createJavaScriptRegexEngine(),
  }));

export type Token = { content: string; color?: string };

/* Returns a function that splits code into lines of coloured tokens. A language
   that is not loaded comes out plain. */
export async function createTokenizer() {
  const highlighter = await load();
  const known = new Set(highlighter.getLoadedLanguages());
  return (code: string, language: string): Token[][] =>
    highlighter.codeToTokens(code, {
      lang: known.has(language) ? language : "text",
      theme: "github-dark-default",
    }).tokens;
}
