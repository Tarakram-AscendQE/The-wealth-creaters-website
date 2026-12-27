/* ─────────────────────────────────────────────────────────────
   The Wealth Creaters — site settings
   This is the only file you need to edit to take the site live.
   A change goes live with the next deploy (README.md, section 1).
   ───────────────────────────────────────────────────────────── */
window.TWC = {

  // true  = review mode: shows the "Preview" ribbon and the dotted "Sample" tags,
  //         and lets a reviewer skip the launch countdown.
  // false = live mode: hides them, and the countdown cannot be skipped.
  //         Set to false only after the checklist in README.md is done.
  previewMode: false,

  // Channel links. Every Subscribe / WhatsApp button on every page uses these.
  links: {
    youtube: "",     // e.g. "https://www.youtube.com/@yourchannel?sub_confirmation=1"
    whatsapp: ""     // e.g. "https://whatsapp.com/channel/XXXXXXXXXXXX"
  },

  // Shown in the footer. Leave a value empty to hide that line.
  contact: {
    phone: "",
    email: "",
    address: ""
  },

  // Event-interest form. Paste a form endpoint that accepts a JSON POST
  // (Formspree, Basin, your own API). Empty = the form validates but sends nothing.
  formEndpoint: "",

  // Launch settings
  launch: {
    at: "2026-12-27T13:00:00+05:30", // the launch moment, India time: 1:00 pm. Hours run from 00 to 23.
    gate: true,                      // true = before "at", visitors see a countdown instead of the site
    style: "lamp",                   // opening of the launch film: "lamp" | "bell" | "sunrise"
    sound: true,                     // soft chimes when someone taps to start the film
    showUntil: "2027-01-31"          // first-time visitors see the film up to the end of this day
  },

  // The public address, used in the sharing details of essay pages made by the composer.
  siteUrl: "https://thewealthcreaters.org"
};
