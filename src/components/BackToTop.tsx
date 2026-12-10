import type { MouseEvent } from "react";
import { goToTop, TOP_ID } from "./goToTop";

interface Props { label: string }

/** A quiet link at the end of a long section. The href is a fallback before hydration. */
export function BackToTop({ label }: Props) {
  function handleBackToTopClick(event: MouseEvent<HTMLAnchorElement>) {
    event.preventDefault();
    goToTop(document.getElementById(TOP_ID));
  }

  return (
    <a className="back-to-top" href={`#${TOP_ID}`} onClick={handleBackToTopClick}>
      <span aria-hidden="true">↑ </span>{label}
    </a>
  );
}
