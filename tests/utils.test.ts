import { describe, expect, it } from "vitest";
import { DEFAULT_CONFIG, readSiteConfig } from "@/config/siteConfig";
import { essayPath, essaySlugOf, normalizePath } from "@/constants/routes";
import { inRupees, projectSavings } from "@/utils/compounding";
import { formatDate, todayIso } from "@/utils/date";
import { cleanPhoneInput, isIndianMobile, toTenDigits } from "@/utils/phone";

describe("phone numbers", () => {
  it.each(["9876543210", "98765 43210", "098765 43210", "+91 98765-43210"])("reads %s", (input) => {
    expect(toTenDigits(input)).toBe("9876543210");
    expect(isIndianMobile(toTenDigits(input))).toBe(true);
  });

  it.each(["", "12345", "5876543210", "98765432101"])("rejects %s", (input) => {
    expect(isIndianMobile(toTenDigits(input))).toBe(false);
  });

  it("drops letters while typing", () => {
    expect(cleanPhoneInput("+91 98a7-6(5")).toBe("+91 987-65");
  });
});

describe("saving calculator", () => {
  it("compounds monthly, with deposits at the start of the month", () => {
    const { total, deposited, growth } = projectSavings({ monthly: 5000, years: 15, rate: 10 });
    expect(deposited).toBe(900_000);
    expect(total).toBeCloseTo(2_089_621, -1);
    expect(growth).toBeCloseTo(total - deposited);
  });

  it("gives the figures quoted beside the calculator", () => {
    const after = (years: number) => projectSavings({ monthly: 5000, years, rate: 10 }).total;
    expect(after(10) / 1e5).toBeCloseTo(10.3, 0);
    expect(after(20) / 1e5).toBeCloseTo(38.3, 0);
    expect(after(20) / after(10)).toBeGreaterThan(3.5);
  });

  it("writes amounts the Indian way", () => {
    expect(inRupees(6200.4)).toEqual({ value: "6,200", unit: null });
    expect(inRupees(2_089_621)).toEqual({ value: "20.90", unit: "lakh" });
    expect(inRupees(17_649_569)).toEqual({ value: "1.76", unit: "crore" });
  });
});

describe("dates", () => {
  it("writes a date in both languages, and nothing for a bad one", () => {
    expect(formatDate("2026-12-27T00:00:00+05:30")).toEqual({ te: "27 డిసెంబర్ 2026", en: "27 December 2026" });
    expect(formatDate("soon")).toEqual({ te: "", en: "" });
    expect(formatDate("2026-13-01")).toEqual({ te: "", en: "" });
  });

  it("gives today as an ISO date", () => {
    expect(todayIso(new Date(2026, 11, 27, 0, 30))).toBe("2026-12-27");
  });
});

describe("addresses", () => {
  it("treats index.html and folders as one page", () => {
    expect(normalizePath("/index.html")).toBe("/");
    expect(normalizePath("/blog/index.html")).toBe("/blog/");
    expect(normalizePath("/blog")).toBe("/blog/");
  });

  it("finds the essay in an address, with or without .html", () => {
    expect(essaySlugOf(essayPath("gold-and-chits"))).toBe("gold-and-chits");
    expect(essaySlugOf("/blog/gold-and-chits")).toBe("gold-and-chits");
    expect(essaySlugOf("/blog/")).toBeNull();
    expect(essaySlugOf("/blog/compose.html")).toBeNull();
    expect(essaySlugOf("/blog/%E0%A4%A.html")).toBe("%E0%A4%A");
  });
});

describe("settings", () => {
  it("falls back to safe defaults for anything missing or mistyped", () => {
    expect(readSiteConfig(undefined)).toEqual(DEFAULT_CONFIG);
    expect(readSiteConfig({ links: "none", launch: { style: "drums" }, contact: null })).toEqual(DEFAULT_CONFIG);
  });

  it("reads and tidies what is set", () => {
    const config = readSiteConfig({
      previewMode: true,
      contact: { phone: 9876543210, email: " hello@example.com " },
      launch: { style: "bell", sound: false },
      siteUrl: "https://example.com/",
    });
    expect(config).toMatchObject({
      previewMode: true,
      contact: { phone: "9876543210", email: "hello@example.com", address: "" },
      launch: { style: "bell", sound: false },
      siteUrl: "https://example.com",
    });
  });
});
