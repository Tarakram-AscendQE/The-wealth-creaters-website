/**
 * The countdown and launch film, as a small state machine outside React: it owns the timing, and the
 * overlay only draws the current state.
 *
 * The idea of the film: the four rising bars of the TWC mark are the four services. Lamps, a bell, or
 * the sun bring each bar up with its name; the bars gather, the arrow climbs, the shield closes, and the
 * name appears.
 */
import { getSiteConfig } from "@/config/siteConfig";
import { LAUNCH_OPEN_CLASS, STORAGE_KEYS } from "@/constants/dom";
import type { LaunchStyle } from "@/types/config";
import { timeLeft, type LaunchMode, type TimeLeft } from "@/utils/launch";
import { chime } from "./chime";
import { prefersReducedMotion } from "./launchSituation";
import { store } from "./storage";

export interface LaunchState {
  /** Null while the site is uncovered. */
  readonly mode: LaunchMode | null;
  readonly style: LaunchStyle;
  readonly timeLeft: TimeLeft;
  readonly playing: boolean;
  /** How many services have their name (and lamp) lit, their bar raised, and their bell rung. */
  readonly lit: number;
  readonly raised: number;
  readonly rings: number;
  readonly gathered: boolean;
  readonly arrow: boolean;
  readonly shield: boolean;
  readonly named: boolean;
  /** How the overlay is leaving: lifted like a curtain, or faded when skipped. */
  readonly exit: "lift" | "fade" | null;
}

const SERVICES = [0, 1, 2, 3] as const;
const ARROW_NOTE = 4;
const NAME_NOTE = 5;

const EXIT_MS = { lift: 960, fade: 340 } as const;
const TICK_MS = 250;

const AT_REST: Omit<LaunchState, "style"> = {
  mode: null,
  timeLeft: timeLeft(0),
  playing: false,
  lit: 0,
  raised: 0,
  rings: 0,
  gathered: false,
  arrow: false,
  shield: false,
  named: false,
  exit: null,
};

export const INITIAL_LAUNCH_STATE: LaunchState = { ...AT_REST, style: "lamp" };

/** Resolves after a pause, or never once the signal is aborted, which ends the sequence that awaits it. */
function pause(ms: number, signal: AbortSignal): Promise<void> {
  return new Promise((resolve) => {
    const timer = setTimeout(resolve, ms);
    signal.addEventListener("abort", () => {
      clearTimeout(timer);
    });
  });
}

export class LaunchFilm {
  #state = INITIAL_LAUNCH_STATE;
  #run = new AbortController();
  readonly #listeners = new Set<() => void>();
  readonly #closedListeners = new Set<() => void>();

  readonly getState = (): LaunchState => this.#state;

  readonly subscribe = (listener: () => void): (() => void) => {
    this.#listeners.add(listener);
    return () => this.#listeners.delete(listener);
  };

  /** Calls the listener each time the overlay has gone after closing. */
  whenClosed(listener: () => void): () => void {
    this.#closedListeners.add(listener);
    return () => this.#closedListeners.delete(listener);
  }

  /** Covers the page and starts the countdown, waits for a start, or both. */
  open(mode: LaunchMode, style: LaunchStyle = getSiteConfig().launch.style): void {
    this.#restart();
    this.#set({ ...AT_REST, mode, style });
    document.documentElement.classList.add(LAUNCH_OPEN_CLASS);
    if (mode === "countdown") this.#countDown();
    else if (mode !== "stage") this.#startUnprompted();
  }

  /** Opens the film in a given style and plays it at once, with sound. */
  replay(style: LaunchStyle): void {
    this.open("film", style);
    this.play(true);
  }

  play(withSound: boolean): void {
    const { mode, playing } = this.#state;
    if (!mode || mode === "countdown" || playing) return;
    const signal = this.#restart();
    this.#set({ playing: true });
    void this.#playScenes(withSound && getSiteConfig().launch.sound, signal);
  }

  close(exit: "lift" | "fade"): void {
    if (!this.#state.mode) return;
    const signal = this.#restart();
    // Only a visitor's own first showing is remembered, not replays or rehearsals.
    if (this.#state.mode === "first") store(STORAGE_KEYS.launchSeen, "1");
    this.#set({ exit });
    void pause(EXIT_MS[exit], signal).then(() => {
      this.uncover();
      this.#closedListeners.forEach((listener) => {
        listener();
      });
    });
  }

  /** Changes the opening without disturbing anything else (keys 1, 2, 3). */
  setStyle(style: LaunchStyle): void {
    if (!this.#state.playing) this.#set({ style });
  }

  /** Chooses an opening by hand: the film then waits for a tap, and a reviewer leaves the countdown. */
  chooseStyle(style: LaunchStyle): void {
    if (this.#state.playing) return;
    this.#restart();
    this.#set({ style, mode: this.#state.mode === "countdown" ? "film" : this.#state.mode });
  }

  /** Stops everything and shows the site at once. */
  uncover(): void {
    this.#restart();
    this.#set({ ...AT_REST });
    document.documentElement.classList.remove(LAUNCH_OPEN_CLASS);
  }

  #set(change: Partial<LaunchState>): void {
    this.#state = { ...this.#state, ...change };
    this.#listeners.forEach((listener) => {
      listener();
    });
  }

  /** Ends whatever was running and returns the signal for what comes next. */
  #restart(): AbortSignal {
    this.#run.abort();
    this.#run = new AbortController();
    return this.#run.signal;
  }

  #countDown(): void {
    const at = Date.parse(getSiteConfig().launch.at);
    const signal = this.#run.signal;
    const tick = () => {
      const left = at - Date.now();
      this.#set({ timeLeft: timeLeft(left) });
      if (left > 0) return;
      this.#restart();
      this.#set({ mode: "first" });
      if (prefersReducedMotion()) this.close("fade");
      else this.#startUnprompted();
    };
    const timer = setInterval(tick, TICK_MS);
    signal.addEventListener("abort", () => {
      clearInterval(timer);
    });
    tick();
  }

  /** A visitor who does not tap sees the film start on its own, without sound. */
  #startUnprompted(): void {
    void pause(this.#state.style === "sunrise" ? 900 : 4500, this.#run.signal).then(() => {
      this.play(false);
    });
  }

  async #playScenes(sound: boolean, signal: AbortSignal): Promise<void> {
    const { style } = this.#state;
    const play = (note: number) => {
      if (sound) chime(note);
    };

    await pause(style === "sunrise" ? 900 : 450, signal);
    for (const service of SERVICES) {
      const count = service + 1;
      play(service);
      if (style === "lamp") {
        this.#set({ lit: count });
        await pause(320, signal);
        this.#set({ raised: count });
        await pause(560, signal);
      } else {
        this.#set({ lit: count, raised: count, rings: count });
        await pause(style === "bell" ? 840 : 700, signal);
      }
    }
    await pause(950, signal);
    this.#set({ gathered: true });
    await pause(1080, signal);
    this.#set({ arrow: true });
    play(ARROW_NOTE);
    await pause(920, signal);
    this.#set({ shield: true });
    await pause(1080, signal);
    this.#set({ named: true });
    play(NAME_NOTE);
    await pause(4400, signal);
    this.close("lift");
  }
}
