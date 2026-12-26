export type Language = "te" | "en";

/** A piece of copy in both languages. */
export type Localized = Readonly<Record<Language, string>>;

export type Channel = "youtube" | "whatsapp";

interface Section {
  readonly title: Localized;
  readonly intro: Localized;
}

export interface HeroContent extends Section {
  readonly register: Localized;
  readonly free: Localized;
  readonly motto: Localized;
  readonly imageAlt: string;
}

export interface StartPath {
  readonly situation: Localized;
  readonly lessons: readonly Localized[];
  readonly show: Localized;
  readonly day: Localized;
}

export interface StartHereContent extends Section {
  readonly panelTitle: Localized;
  readonly showLabel: Localized;
  readonly disclaimer: Localized;
  readonly paths: readonly StartPath[];
}

export interface Subject {
  readonly name: Localized;
  readonly summary: Localized;
  readonly note?: Localized;
  readonly topics: readonly Localized[];
}

export interface SubjectsContent {
  readonly title: Localized;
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
}

export interface ShowsContent {
  readonly title: Localized;
  readonly formats: readonly { readonly name: Localized; readonly summary: Localized }[];
  readonly guideTitle: Localized;
  readonly sampleNote: Localized;
  readonly schedule: readonly ScheduledShow[];
  readonly today: Localized;
}

export interface EssaysTeaserContent extends Section {
  readonly all: Localized;
}

export interface PledgeContent extends Section {
  readonly promises: readonly { readonly title: Localized; readonly text: Localized }[];
  readonly warning: Localized;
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
}

/** What the event-interest form can tell the visitor. */
export type EventFormMessage = "invalid" | "consent" | "sending" | "sent" | "failed" | "notConnected";

export interface EventsContent extends Section {
  readonly kinds: readonly { readonly title: Localized; readonly summary: Localized }[];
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

export interface TextSectionContent {
  readonly title: Localized;
  readonly text: Localized;
}

export interface FaqContent {
  readonly title: Localized;
  readonly questions: readonly { readonly question: Localized; readonly answer: Localized }[];
}

export interface PartnersContent {
  readonly title: Localized;
  readonly groups: readonly TextSectionContent[];
}
