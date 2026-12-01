/* dates are read in India, where the content is written */
const date = new Intl.DateTimeFormat("en-IN", {
  day: "numeric",
  month: "short",
  year: "numeric",
  timeZone: "Asia/Kolkata",
});

export const formatDate = (value: Date) => date.format(value);

export const countOf = (total: number, noun: string) =>
  `${total} ${total === 1 ? noun : `${noun}s`}`;
