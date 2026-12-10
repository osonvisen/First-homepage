import type { PostDate } from "./post";

/** «10. desember 2026» or «10 December 2026». UTC on both sides, so the build and the browser agree. */
export function formatPostDate(date: PostDate, locale: string): string {
  return new Intl.DateTimeFormat(locale, { dateStyle: "long", timeZone: "UTC" }).format(new Date(`${date}T00:00:00Z`));
}
