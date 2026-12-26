import type { ReactNode } from "react";

function Icon({ filled = false, children }: { readonly filled?: boolean; readonly children: ReactNode }) {
  return (
    <svg
      viewBox="0 0 24 24"
      className="size-5 flex-none"
      aria-hidden="true"
      {...(filled
        ? { fill: "currentColor" }
        : { fill: "none", stroke: "currentColor", strokeWidth: 2, strokeLinejoin: "round" })}
    >
      {children}
    </svg>
  );
}

export function PlayIcon() {
  return (
    <Icon filled>
      <path d="M8 5v14l11-7z" />
    </Icon>
  );
}

export function ChatIcon() {
  return (
    <Icon>
      <path d="M4 20l1.4-4.2A8 8 0 1 1 8.3 19L4 20z" />
    </Icon>
  );
}

export function CalendarIcon() {
  return (
    <Icon>
      <path d="M4 6h16v14H4zM4 10h16M8 3v5M16 3v5" />
    </Icon>
  );
}

export function PageIcon() {
  return (
    <Icon>
      <path d="M6 3h9l4 4v14H6zM9 11h7M9 15h7" />
    </Icon>
  );
}

export function MenuIcon() {
  return (
    <Icon>
      <path d="M4 7h16M4 12h16M4 17h16" />
    </Icon>
  );
}
