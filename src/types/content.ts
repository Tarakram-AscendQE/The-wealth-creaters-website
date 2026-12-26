import type { SubjectId } from "@/constants/subjects";

export type Language = "te" | "en";

/** A piece of copy in both languages. */
export type Localized = Readonly<Record<Language, string>>;

export type Channel = "youtube" | "whatsapp";

interface Section {
  readonly title: Localized;
  readonly intro: Localized;
}

export interface TitledText {
  readonly title: Localized;
  readonly text: Localized;
}

/** A heading over a few short pieces, such as steps. */
export interface TitledListContent {
  readonly title: Localized;
  readonly intro?: Localized;
  readonly items: readonly TitledText[];
}

/** Something to learn, with a short explanation of it. */
export interface Lesson {
  readonly name: Localized;
  readonly explanation: Localized;
}

export interface PageLink {
  readonly href: string;
  readonly name: Localized;
  readonly text: Localized;
}

export interface PageLinksContent {
  readonly title: Localized;
  readonly links: readonly PageLink[];
}

export interface HeroContent extends Section {
  readonly register: Localized;
  readonly free: Localized;
  readonly motto: Localized;
  readonly imageAlt: string;
}

export interface StartPath {
  readonly situation: Localized;
  readonly lessons: readonly Lesson[];
  readonly show: Localized;
  readonly day: Localized;
}

export interface StartHereContent extends Section {
  readonly panelTitle: Localized;
  readonly showLabel: Localized;
  readonly disclaimer: Localized;
  readonly paths: readonly StartPath[];
}

export interface WordsContent extends Section {
  readonly words: readonly { readonly word: Localized; readonly meaning: Localized }[];
}

export interface Subject {
  readonly id: SubjectId;
  readonly name: Localized;
  readonly summary: Localized;
  readonly note?: Localized;
  readonly topics: readonly Lesson[];
  readonly questions: readonly Localized[];
}

export interface SubjectsContent extends Section {
  readonly questionsTitle: Localized;
  /** Link to the essays on a subject. */
  readonly essays: Localized;
  readonly subjects: readonly Subject[];
}

export interface ScheduledShow {
  /** As returned by Date.getDay(): 0 is Sunday. */
  readonly weekday: number;
  readonly day: Localized;
  readonly title: Localized;
  readonly summary: Localized;
  readonly subject: Localized;
  readonly format: Localized;
  /** Examples of what the show takes up. */
  readonly questions?: readonly Localized[];
}

export interface ShowFormat {
  readonly name: Localized;
  readonly summary: Localized;
  /** When this format is the one to pick. */
  readonly suits: Localized;
}

export interface ShowsContent extends Section {
  readonly formats: readonly ShowFormat[];
  readonly guideTitle: Localized;
  readonly sampleNote: Localized;
  readonly schedule: readonly ScheduledShow[];
  readonly today: Localized;
}

interface ExampleLines {
  readonly title: Localized;
  readonly lines: readonly Localized[];
}

export interface LiveCommentaryContent extends Section {
  readonly said: ExampleLines;
  readonly neverSaid: ExampleLines;
}

export interface EssaysTeaserContent extends Section {
  readonly all: Localized;
}

export interface PledgeContent extends Section {
  readonly howToCheck: Localized;
  readonly promises: readonly (TitledText & {
    /** How a visitor can tell whether the promise is kept. */
    readonly check: Localized;
  })[];
  readonly warning: Localized;
}

export interface MoneyLostContent extends TitledListContent {
  readonly call: Localized;
  readonly portal: Localized;
}

export interface ScamCheckContent extends Section {
  readonly signs: readonly Localized[];
  readonly checks: readonly Localized[];
  readonly share: Localized;
  readonly signCount: { readonly one: Localized; readonly other: Localized };
  readonly verdict: { readonly clear: Localized; readonly warning: Localized };
  readonly shareText: Localized;
}

export interface CompoundingContent extends Section {
  readonly monthly: Localized;
  readonly years: Localized;
  readonly rate: Localized;
  readonly result: Localized;
  readonly put: Localized;
  readonly growth: Localized;
  readonly note: Localized;
  readonly units: Readonly<Record<"lakh" | "crore" | "year" | "years", Localized>>;
  readonly reading: TitledListContent;
}

/** What the event-interest form can tell the visitor. */
export type EventFormMessage = "invalid" | "consent" | "sending" | "sent" | "failed" | "notConnected";

export interface EventKind {
  readonly title: Localized;
  readonly summary: Localized;
  readonly audience: Localized;
  readonly questions: readonly Localized[];
  readonly prepare: Localized;
}

export interface EventsContent extends Section {
  readonly kinds: readonly EventKind[];
  readonly cityLine: Localized;
  readonly sampleNote: Localized;
  readonly form: {
    readonly title: Localized;
    readonly name: { readonly label: Localized; readonly error: Localized };
    readonly phone: { readonly label: Localized; readonly error: Localized; readonly placeholder: string };
    readonly city: {
      readonly label: Localized;
      readonly error: Localized;
      readonly placeholder: Localized;
      readonly options: readonly Localized[];
    };
    readonly topic: { readonly label: Localized; readonly options: readonly Localized[] };
    readonly consent: Localized;
    readonly submit: Localized;
    readonly messages: Readonly<Record<EventFormMessage, Localized>>;
  };
}

export interface FaqContent {
  readonly title: Localized;
  readonly questions: readonly { readonly question: Localized; readonly answer: Localized }[];
}

export interface PartnersContent {
  readonly title: Localized;
  readonly groups: readonly TitledText[];
}
