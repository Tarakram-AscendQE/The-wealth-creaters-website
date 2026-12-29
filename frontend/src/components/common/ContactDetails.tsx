import type { ReactNode } from "react";
import type { SiteConfig } from "@/types/config";

/** The contact details that are set in config.js, in order: phone, email, address. */
export function contactItems({ phone, email, address }: SiteConfig["contact"], linkClassName?: string): ReactNode[] {
  const items: ReactNode[] = [];
  if (phone) {
    items.push(
      <a key="phone" href={`tel:${phone.replace(/[^\d+]/g, "")}`} className={linkClassName}>
        {phone}
      </a>,
    );
  }
  if (email) {
    items.push(
      <a key="email" href={`mailto:${email}`} className={linkClassName}>
        {email}
      </a>,
    );
  }
  if (address) items.push(address);
  return items;
}
