import type { CompoundingContent } from "@/types/content";

/** The monthly-saving calculator, and how to read its result. The figures under `reading` are checked by a test. */
export const COMPOUNDING: CompoundingContent = {
  title: {
    te: "చిన్న పొదుపు, దీర్ఘకాలం.",
    en: "Small savings, long time.",
  },
  intro: {
    te: "నెలనెలా చేసే పొదుపు కాలంతో ఎలా పెరుగుతుందో మీ అంకెలతోనే చూడండి. మా కార్యక్రమాల్లో ఇలాంటి లెక్కలనే సులభంగా వివరిస్తాం.",
    en: "See how a monthly saving grows with time, using your own numbers. This is the kind of arithmetic our shows make simple.",
  },
  monthly: {
    te: "నెలకు పొదుపు",
    en: "Monthly saving",
  },
  years: {
    te: "ఎన్ని సంవత్సరాలు",
    en: "Number of years",
  },
  rate: {
    te: "ఊహాత్మక వార్షిక వృద్ధి",
    en: "Assumed yearly growth",
  },
  result: {
    te: "చివరికి అంచనా మొత్తం",
    en: "Estimated value at the end",
  },
  put: {
    te: "మీరు పెట్టింది",
    en: "You put in",
  },
  growth: {
    te: "పెరిగింది",
    en: "Growth",
  },
  note: {
    te: "ఇది అవగాహన కోసం చూపే ఊహాత్మక లెక్క. నెలవారీ చక్రవడ్డీ, నెల మొదట్లో పొదుపు అనే అంచనాతో. రాబడికి హామీ లేదు. నిజమైన ఫలితం ఎక్కువ లేదా తక్కువ కావచ్చు.",
    en: "An illustration for learning, assuming monthly compounding and a deposit at the start of each month. Returns are not guaranteed. Real outcomes can be higher or lower.",
  },
  units: {
    lakh: {
      te: "లక్షలు",
      en: "lakh",
    },
    crore: {
      te: "కోట్లు",
      en: "crore",
    },
    year: {
      te: "ఏడాది",
      en: "year",
    },
    years: {
      te: "ఏళ్లు",
      en: "years",
    },
  },
  reading: {
    title: { te: "ఈ లెక్క చెప్పే నాలుగు విషయాలు", en: "Four things this arithmetic shows" },
    items: [
      {
        title: { te: "మొత్తం కన్నా కాలం బలమైనది.", en: "Time does more than the amount." },
        text: {
          te: "నెలకు ₹5,000, ఏటా 10% వృద్ధి అనుకుంటే: 10 ఏళ్లకు దాదాపు ₹10 లక్షలు, 20 ఏళ్లకు దాదాపు ₹38 లక్షలు. పెట్టింది రెట్టింపు, అంచనా మొత్తం మూడున్నర రెట్ల కన్నా ఎక్కువ.",
          en: "Take ₹5,000 a month at an assumed 10%: about ₹10 lakh after 10 years and about ₹38 lakh after 20. You put in twice as much, and the estimate is more than three and a half times as large.",
        },
      },
      {
        title: { te: "వృద్ధి రేటు ఒక ఊహ.", en: "The growth rate is a guess." },
        text: {
          te: "మార్కెట్ పెట్టుబడులు ప్రతి ఏడాదీ ఒకే రేటుతో పెరగవు. కొన్నేళ్లు తగ్గుతాయి కూడా. 6%, 12% రెండూ నొక్కి తేడా చూడండి.",
          en: "Market investments do not grow at the same rate every year, and in some years they fall. Press 6% and then 12% to see how much rides on the guess.",
        },
      },
      {
        title: { te: "ధరలు కూడా పెరుగుతాయి.", en: "Prices grow too." },
        text: {
          te: "ఈ రోజు ₹10 లక్షలతో కొనగలిగేదాన్ని 20 ఏళ్ల తర్వాత అదే మొత్తంతో కొనలేం. లక్ష్యం పెట్టుకునేటప్పుడు ఆనాటి ఖర్చును అంచనా వేయండి.",
          en: "In 20 years, ₹10 lakh will not buy what it buys today. When you set a goal, estimate what it will cost at that time.",
        },
      },
      {
        title: { te: "అప్పుకూ ఇదే లెక్క.", en: "It works on debt as well." },
        text: {
          te: "తీర్చని రుణంపై వడ్డీ కూడా ఇలాగే పెరుగుతుంది. అప్పుడు కాలం మీకు వ్యతిరేకంగా పనిచేస్తుంది.",
          en: "Interest on an unpaid loan grows the same way. There, time works against you.",
        },
      },
    ],
  },
};
