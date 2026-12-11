// Dates are stored in UTC and always shown in Philippine time, whatever the server's time zone
// (Vercel runs in UTC), so the customer and the admin see the same clock.
const MANILA_DATE_TIME = new Intl.DateTimeFormat("en-PH", {
  dateStyle: "medium",
  timeStyle: "short",
  timeZone: "Asia/Manila",
});

const MANILA_LONG = new Intl.DateTimeFormat("en-PH", {
  dateStyle: "long",
  timeStyle: "short",
  timeZone: "Asia/Manila",
});

/** "Dec 10, 2026, 1:58 PM": compact, for tables. */
export function formatDateTime(date: Date): string {
  return MANILA_DATE_TIME.format(date);
}

/** "December 10, 2026 at 1:58 PM": for sentences. */
export function formatDateTimeLong(date: Date): string {
  return MANILA_LONG.format(date);
}
