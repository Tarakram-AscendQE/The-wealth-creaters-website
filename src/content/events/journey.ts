import type { Localized, TitledListContent } from "@/types/content";

/** Headings over the details of each kind of event. The details are in events.ts. */
export const EVENT_DETAILS = {
  title: { te: "ఏ ఈవెంట్ మీ కోసం?", en: "Which event is for you?" },
  audience: { te: "ఎవరి కోసం", en: "Who it is for" },
  questions: { te: "తీసుకునే ప్రశ్నలు", en: "Questions it takes up" },
  prepare: { te: "వచ్చే ముందు", en: "Before you come" },
} as const satisfies Record<string, Localized>;

/** From registering to the day of the event. */
export const EVENT_JOURNEY: TitledListContent = {
  title: { te: "పేరు నమోదు చేశాక ఏం జరుగుతుంది?", en: "What happens after you register?" },
  items: [
    {
      title: { te: "మీ ఆసక్తి మాకు తెలుస్తుంది", en: "We know you are interested" },
      text: {
        te: "పై ఫారం టికెట్ కాదు, బుకింగ్ కాదు. మీ నగరంలో ఎంతమందికి ఏ అంశంపై ఆసక్తి ఉందో మాకు చెబుతుంది.",
        en: "The form above is not a ticket or a booking. It tells us how many people in your city are interested, and in what.",
      },
    },
    {
      title: { te: "తేదీ ఖరారైతే చెబుతాం", en: "We tell you when a date is fixed" },
      text: {
        te: "మీ నగరంలో ఈవెంట్ ఉన్నప్పుడు ఫోన్ లేదా వాట్సాప్ ద్వారా సంప్రదిస్తాం. మీ నంబర్‌ను వేరే దేనికీ వాడము.",
        en: "When there is an event in your city, we contact you by phone or WhatsApp. We use your number for nothing else.",
      },
    },
    {
      title: { te: "ఆహ్వానం మాదేనా అని చూడండి", en: "Check that the invitation is ours" },
      text: {
        te: "ఈవెంట్ సమాచారం మా అధికారిక వాట్సాప్ ఛానెల్‌లో కూడా ఉంటుంది. మా పేరుతో చాట్‌లో డబ్బు అడిగితే, అది మేము కాదు.",
        en: "Event news also goes on our official WhatsApp channel. If a chat asks for money in our name, it is not us.",
      },
    },
    {
      title: { te: "మీ ప్రశ్నతో రండి", en: "Come with your question" },
      text: {
        te: "తెరపై అడగలేనిది ఇక్కడ అడగవచ్చు. ఇంట్లో నిర్ణయాలు కలిసి తీసుకునేవారిని కూడా తీసుకురండి.",
        en: "Ask here what you could not ask a screen. Bring along whoever makes these decisions with you at home.",
      },
    },
  ],
};
