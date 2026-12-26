import { describe, expect, it } from "vitest";
import { readSiteConfig } from "@/config/siteConfig";
import { decideLaunchMode, isClosedToVisitors, timeLeft, type LaunchSituation } from "@/utils/launch";

const settings = {
  previewMode: false,
  launch: { at: "2026-12-27T00:00:00+05:30", gate: true, style: "lamp", sound: true, showUntil: "2027-01-31" },
};
const BEFORE = Date.parse("2026-12-26T23:59:59+05:30");
const AFTER = Date.parse("2026-12-27T00:00:00+05:30");

function mode(change: Partial<LaunchSituation> = {}, overrides: object = {}) {
  return decideLaunchMode({
    config: readSiteConfig({ ...settings, ...overrides }),
    hash: "",
    now: AFTER,
    seen: false,
    reducedMotion: false,
    ...change,
  });
}

describe("decideLaunchMode", () => {
  it("shows the countdown until the launch moment, then the film on a first visit", () => {
    expect(mode({ now: BEFORE })).toBe("countdown");
    expect(mode({ now: AFTER })).toBe("first");
  });

  it("leaves returning visitors and reduced motion alone", () => {
    expect(mode({ seen: true })).toBeNull();
    expect(mode({ reducedMotion: true })).toBeNull();
  });

  it("stops showing the film after the last day, India time", () => {
    expect(mode({ now: Date.parse("2027-01-31T23:59:00+05:30") })).toBe("first");
    expect(mode({ now: Date.parse("2027-02-01T00:00:00+05:30") })).toBeNull();
  });

  it("opens the stage at any time, and a replay only once the countdown is over", () => {
    expect(mode({ hash: "#stage", now: BEFORE })).toBe("stage");
    expect(mode({ hash: "#launch", now: BEFORE })).toBe("countdown");
    expect(mode({ hash: "#launch", seen: true })).toBe("film");
  });

  it("lets a reviewer replay the film during the countdown", () => {
    expect(mode({ hash: "#launch", now: BEFORE }, { previewMode: true })).toBe("film");
  });

  it("shows the site when there is no gate, no launch moment, or no settings", () => {
    const { launch } = settings;
    expect(mode({ now: BEFORE }, { launch: { ...launch, gate: false } })).toBeNull();
    expect(mode({}, { launch: { ...launch, at: "" } })).toBeNull();
    expect(mode({}, { launch: undefined })).toBeNull();
  });
});

describe("isClosedToVisitors", () => {
  it("is true only before the launch, for live visitors", () => {
    expect(isClosedToVisitors(readSiteConfig(settings), BEFORE)).toBe(true);
    expect(isClosedToVisitors(readSiteConfig(settings), AFTER)).toBe(false);
    expect(isClosedToVisitors(readSiteConfig({ ...settings, previewMode: true }), BEFORE)).toBe(false);
  });
});

describe("timeLeft", () => {
  it("splits the time and never goes below zero", () => {
    expect(timeLeft(((2 * 24 + 3) * 3600 + 4 * 60 + 5) * 1000 + 999)).toEqual({
      days: 2,
      hours: 3,
      minutes: 4,
      seconds: 5,
    });
    expect(timeLeft(-1)).toEqual({ days: 0, hours: 0, minutes: 0, seconds: 0 });
  });
});
