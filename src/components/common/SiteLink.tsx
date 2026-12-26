import type { AnchorHTMLAttributes } from "react";
import { Link } from "react-router";

export interface SiteLinkProps extends AnchorHTMLAttributes<HTMLAnchorElement> {
  readonly href: string;
}

/** A link: to another page through the router, or to a section of this page or another site by the browser. */
export function SiteLink({ href, children, ...rest }: SiteLinkProps) {
  if (href.startsWith("/")) {
    return (
      <Link to={href} {...rest}>
        {children}
      </Link>
    );
  }
  return (
    <a href={href} {...rest}>
      {children}
    </a>
  );
}
