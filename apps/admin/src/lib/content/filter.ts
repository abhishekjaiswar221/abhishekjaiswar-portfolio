/* The search above a list. Every word typed has to appear somewhere in the
   entry's text, in any order and any case. */
export function matches(text: string, query: string) {
  const haystack = text.toLowerCase();
  return query
    .toLowerCase()
    .split(/\s+/)
    .every((word) => haystack.includes(word));
}
