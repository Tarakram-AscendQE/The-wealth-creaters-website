import { DEFAULT_CONFIG, getSiteConfig } from "@/config/siteConfig";
import type { SiteConfig } from "@/types/config";
import { useClientValue } from "./useClientValue";

export function useSiteConfig(): SiteConfig {
  return useClientValue(getSiteConfig, DEFAULT_CONFIG);
}
