/** Names shared between the page template, the startup script, the styles, and the app. */

/** On <html> in preview mode; shows the ribbon and the "Sample" tags. */
export const PREVIEW_CLASS = "is-preview";
/** On <html> while the countdown or launch film covers the page. */
export const LAUNCH_OPEN_CLASS = "launch-open";
/** On <html> once the app is running. */
export const APP_READY_ATTRIBUTE = "data-app";
/** The <script type="application/json"> that carries an essay inside its own page. */
export const ESSAY_DATA_ID = "essay-data";

export const STORAGE_KEYS = {
  language: "twc-lang",
  launchSeen: "twc-launch-seen",
  author: "twc-author",
} as const;
