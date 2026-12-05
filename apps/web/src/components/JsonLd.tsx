/* Structured data in the page. `<` is escaped, so text from the database can't
   close the script early. */
export function JsonLd({ data }: { data: object | undefined }) {
  if (!data) return null;
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{
        __html: JSON.stringify(data).replace(/</g, "\\u003c"),
      }}
    />
  );
}
