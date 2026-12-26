import type { LiveCommentaryContent, Localized } from "@/types/content";

/** Heading over the questions each show takes up. The questions are in shows.ts. */
export const QUESTIONS_BY_SHOW = {
  title: { te: "మీ ప్రశ్న ఏ కార్యక్రమంలోకి వస్తుంది?", en: "Which show takes your question?" },
  intro: {
    te: "కొన్ని ఉదాహరణలు. ఇలాంటి ప్రశ్న మీకు ఉంటే, ఏ రోజు కార్యక్రమం చూడాలో ఇక్కడ తెలుస్తుంది.",
    en: "Some examples, to show which day to watch when you have a question like these.",
  },
} as const satisfies Record<string, Localized>;

/** What live commentary says, and what it never says. The lines are examples, not quotations. */
export const LIVE_COMMENTARY: LiveCommentaryContent = {
  title: { te: "లైవ్‌లో సందర్భం ఉంటుంది, సలహా ఉండదు.", en: "Live, you get context and no calls." },
  intro: {
    te: "బడ్జెట్, పాలసీ, ఫలితాల రోజుల్లో తొందర ఎక్కువగా ఉంటుంది. అలాంటప్పుడు మా మాటలు ఎలా ఉంటాయో, ఎలా ఉండవో కొన్ని ఉదాహరణలు.",
    en: "Budget, policy and results days are when people rush. Here are examples of how we talk on those days, and how we do not.",
  },
  said: {
    title: { te: "ఇలా చెబుతాం", en: "What we say" },
    lines: [
      {
        te: "“RBI రేటు మారింది. ఫ్లోటింగ్ రేటు గృహ రుణాలపై దాని ప్రభావం ఇలా ఉంటుంది.”",
        en: "“The RBI has changed its rate. Here is how that reaches a floating-rate home loan.”",
      },
      {
        te: "“ఈ కంపెనీ అమ్మకాలు పెరిగాయి, లాభం తగ్గింది. కారణం ఎక్కడ వెతకాలో చూద్దాం.”",
        en: "“This company's sales rose and its profit fell. Let us see where to look for the reason.”",
      },
      {
        te: "“ఈ పన్ను మార్పు ఎవరికి వర్తిస్తుందో, ఎవరికి వర్తించదో ఇదీ.”",
        en: "“Here is who this tax change applies to, and who it does not.”",
      },
    ],
  },
  neverSaid: {
    title: { te: "ఇలా ఎప్పుడూ చెప్పము", en: "What we never say" },
    lines: [
      { te: "“బ్యాంక్ షేర్లు కొనడానికి ఇదే సమయం.”", en: "“Now is the time to buy bank shares.”" },
      { te: "“టార్గెట్ ఇంత, స్టాప్‌లాస్ ఇంత.”", en: "“Here is the target, and here is the stop-loss.”" },
      { te: "“ఈ రోజే ఈ పథకంలో చేరండి.”", en: "“Join this scheme today.”" },
    ],
  },
};
