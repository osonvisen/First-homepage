// @vitest-environment jsdom
import { expect, it, vi } from "vitest";
import { goToTop } from "../src/components/goToTop.ts";

it("scrolls up, keeps the query but drops the hash, and moves focus", () => {
  const scrollTo = vi.spyOn(window, "scrollTo").mockImplementation(() => {});
  document.body.innerHTML = '<a href="/">Home</a>';
  const link = document.querySelector("a");
  history.replaceState(null, "", "/en/?a=1#experience");

  goToTop(link);

  expect(location.pathname + location.search + location.hash).toBe("/en/?a=1");
  expect(scrollTo).toHaveBeenCalledWith({ top: 0 });
  expect(document.activeElement).toBe(link);
});
