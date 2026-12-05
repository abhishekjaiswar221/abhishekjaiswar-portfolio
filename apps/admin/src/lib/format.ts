/* dates are read in India, where the content is written */
const date = new Intl.DateTimeFormat("en-IN", {
  day: "numeric",
  month: "short",
  year: "numeric",
  timeZone: "Asia/Kolkata",
});

export const formatDate = (value: Date) => date.format(value);

const dateTime = new Intl.DateTimeFormat("en-IN", {
  day: "numeric",
  month: "short",
  year: "numeric",
  hour: "numeric",
  minute: "2-digit",
  timeZone: "Asia/Kolkata",
});

export const formatDateTime = (value: Date) => dateTime.format(value);

/* a stored day has no time zone, so it is read and shown in UTC */
const month = new Intl.DateTimeFormat("en-IN", {
  month: "short",
  year: "numeric",
  timeZone: "UTC",
});

export const formatMonth = (day: string) =>
  month.format(new Date(`${day}T00:00:00Z`));

const wholeDay = new Intl.DateTimeFormat("en-IN", {
  day: "numeric",
  month: "short",
  year: "numeric",
  timeZone: "UTC",
});

export const formatDay = (day: string) =>
  wholeDay.format(new Date(`${day}T00:00:00Z`));

export const formatSize = (bytes: number) =>
  bytes < 1024 * 1024
    ? `${Math.max(1, Math.round(bytes / 1024))} KB`
    : `${(bytes / (1024 * 1024)).toFixed(1)} MB`;

export const countOf = (total: number, noun: string) =>
  `${total} ${total === 1 ? noun : `${noun}s`}`;
