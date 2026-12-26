import type { ReactNode } from "react";
import { cn } from "@/utils/cn";

/** The page column. */
export function Container({
  children,
  className,
}: {
  readonly children: ReactNode;
  readonly className?: string | undefined;
}) {
  return <div className={cn("mx-auto w-[min(1180px,100%-40px)]", className)}>{children}</div>;
}
