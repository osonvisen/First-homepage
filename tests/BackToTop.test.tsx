// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from "vitest";
import { act } from "react";
import { createRoot, type Root } from "react-dom/client";
import { BackToTop } from "../src/components/BackToTop.tsx";
import { TOP_ID } from "../src/components/goToTop.ts";

// Tells React that this jsdom test drives updates through act().
(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

let root: Root | undefined;

afterEach(() => {
  act(() => root?.unmount());
  document.body.innerHTML = "";
});

function renderInPage(): HTMLAnchorElement {
  document.body.innerHTML = `<a id="${TOP_ID}" href="#content">Skip</a><div id="app"></div>`;
  const container = document.getElementById("app");
  if (!container) throw new Error("Missing test container");
  root = createRoot(container);
  act(() => root?.render(<BackToTop label="Til toppen" />));
  const link = container.querySelector("a");
  if (!link) throw new Error("BackToTop rendered no link");
  return link;
}

describe("BackToTop", () => {
  it("links to the top of the page, so it also works before hydration", () => {
    expect(renderInPage().getAttribute("href")).toBe(`#${TOP_ID}`);
  });

  it("reads only the label to screen readers, not the arrow", () => {
    const link = renderInPage();
    expect(link.querySelector('[aria-hidden="true"]')?.textContent).toBe("↑ ");
    expect(link.textContent).toBe("↑ Til toppen");
  });

  it("drops the section from the URL and moves focus to the top on click", () => {
    vi.spyOn(window, "scrollTo").mockImplementation(() => {});
    history.replaceState(null, "", "/#projects");
    const link = renderInPage();

    act(() => link.click());

    expect(location.pathname + location.hash).toBe("/");
    expect(document.activeElement?.id).toBe(TOP_ID);
  });
});
