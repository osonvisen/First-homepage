import { expect, it } from "vitest";
import { formatPostDate } from "../src/blog/formatDate.ts";
import type { PostDate } from "../src/blog/post.ts";

it("writes the date out in Norwegian and British English", () => {
  expect(formatPostDate("2026-12-10" as PostDate, "nb-NO")).toBe("10. desember 2026");
  expect(formatPostDate("2026-12-10" as PostDate, "en-GB")).toBe("10 December 2026");
});

it("keeps the date whatever the time zone, also on the first of the month", () => {
  expect(formatPostDate("2026-01-01" as PostDate, "en-GB")).toBe("1 January 2026");
});
