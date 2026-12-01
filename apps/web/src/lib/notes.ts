/* The next older note, wrapping from the oldest back to the newest. The list is
   newest first. */
export function nextNote<T extends { slug: string }>(
  notes: T[],
  slug: string,
): T | undefined {
  const i = notes.findIndex((n) => n.slug === slug);
  const next = notes[(i + 1) % notes.length];
  return i === -1 || next?.slug === slug ? undefined : next;
}
