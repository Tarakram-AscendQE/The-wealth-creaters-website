import type { ShowsContent } from "@/types/content";

/** Formats, the weekly programme guide, and questions each show takes up. Weekday 0 is Sunday. Show titles are working titles. */
export const SHOWS: ShowsContent = {
  title: {
    te: "వారమంతా, నాలుగు రూపాల్లో.",
    en: "All week, in four formats.",
  },
  intro: {
    te: "కొన్ని చూడటానికి, కొన్ని వినడానికి, కొన్ని ప్రత్యక్షంగా ప్రశ్నలు అడగడానికి. మీ సమయానికి సరిపోయే రూపం ఎంచుకోండి.",
    en: "Some to watch, some to listen to, some where you can ask questions live. Pick the form that fits your time.",
  },
  formats: [
    {
      name: {
        te: "ఇంటర్వ్యూలు",
        en: "Interviews",
      },
      summary: {
        te: "పెట్టుబడిదారులు, వ్యవస్థాపకులు, నిపుణులతో తీరికగా సాగే సంభాషణలు.",
        en: "Unhurried conversations with investors, founders and experts.",
      },
      suits: {
        te: "ఒక నిపుణుడు నిర్ణయాలు ఎలా తీసుకున్నారో, ఎక్కడ పొరబడ్డారో పూర్తిగా వినాలనుకున్నప్పుడు.",
        en: "When you want to hear in full how an expert made their decisions, and where they went wrong.",
      },
    },
    {
      name: {
        te: "పాడ్‌కాస్ట్‌లు",
        en: "Podcasts",
      },
      summary: {
        te: "ప్రయాణంలో, పనిలో వినగలిగే ఎపిసోడ్లు.",
        en: "Episodes for the commute and the workday.",
      },
      suits: {
        te: "తెర చూడటం కుదరనప్పుడు. బస్సులో, పొలంలో, వంటింట్లో.",
        en: "When you cannot look at a screen: on the bus, in the field, in the kitchen.",
      },
    },
    {
      name: {
        te: "లైవ్ కామెంటరీ",
        en: "Live commentary",
      },
      summary: {
        te: "బడ్జెట్, పాలసీ, ఫలితాల రోజుల్లో ప్రత్యక్ష విశ్లేషణ. సందర్భం చెబుతాం. కొనండి, అమ్మండి అని చెప్పము.",
        en: "Live analysis on budget, policy and results days. Context, never buy or sell calls.",
      },
      suits: {
        te: "వార్త వచ్చిన రోజే దాని అర్థం తెలుసుకోవాలనుకున్నప్పుడు.",
        en: "When you want to know what the news means on the day it breaks.",
      },
    },
    {
      name: {
        te: "కథలు",
        en: "Stories",
      },
      summary: {
        te: "తెలుగు నేలపై సంపద సృష్టించిన వారి ప్రయాణాలు.",
        en: "Journeys of people who built wealth on Telugu soil.",
      },
      suits: {
        te: "అంకెల కన్నా మనుషుల అనుభవం నుంచి నేర్చుకోవాలనుకున్నప్పుడు.",
        en: "When you learn better from people's experience than from figures.",
      },
    },
  ],
  guideTitle: {
    te: "వారపు కార్యక్రమ పట్టిక",
    en: "Weekly programme guide",
  },
  sampleNote: {
    te: "నమూనా పట్టిక. కార్యక్రమాల పేర్లు ఇంకా ఖరారు కాలేదు.",
    en: "Sample schedule. Show titles are working titles.",
  },
  schedule: [
    {
      weekday: 1,
      day: {
        te: "సోమవారం",
        en: "Monday",
      },
      title: {
        te: "మార్కెట్ పాఠశాల",
        en: "Market School",
      },
      summary: {
        te: "మార్కెట్ ఎలా పనిచేస్తుందో వారానికి ఒక పాఠం.",
        en: "One lesson a week on how the market works.",
      },
      subject: {
        te: "స్టాక్ మార్కెట్లు",
        en: "Stock markets",
      },
      format: {
        te: "పాడ్‌కాస్ట్",
        en: "Podcast",
      },
      questions: [
        { te: "ఇండెక్స్ పెరిగిన రోజే నా షేర్ ఎందుకు తగ్గింది?", en: "Why did my share fall on a day the index rose?" },
        { te: "కంపెనీ ఫలితాల్లో ముందు ఏం చూడాలి?", en: "What do I look at first in a company's results?" },
      ],
    },
    {
      weekday: 2,
      day: {
        te: "మంగళవారం",
        en: "Tuesday",
      },
      title: {
        te: "మనీ మాట",
        en: "Money Maata",
      },
      summary: {
        te: "పొదుపు, బీమా, పన్నులపై నిపుణులతో ముఖాముఖి.",
        en: "Experts on savings, insurance and tax.",
      },
      subject: {
        te: "పర్సనల్ ఫైనాన్స్",
        en: "Personal finance",
      },
      format: {
        te: "ఇంటర్వ్యూ",
        en: "Interview",
      },
      questions: [
        {
          te: "బీమా, పెట్టుబడి కలిపిన పాలసీని ఎలా అర్థం చేసుకోవాలి?",
          en: "How do I make sense of a policy that mixes insurance and investment?",
        },
        { te: "ఆదాయ పన్నులో నాకు ఏ మినహాయింపులు వర్తిస్తాయి?", en: "Which income tax deductions apply to me?" },
      ],
    },
    {
      weekday: 3,
      day: {
        te: "బుధవారం",
        en: "Wednesday",
      },
      title: {
        te: "భూమి భద్రం",
        en: "Bhoomi Bhadram",
      },
      summary: {
        te: "కొనే ముందు చూడాల్సిన పత్రాలు, అనుమతులు.",
        en: "The papers and approvals to check before you buy.",
      },
      subject: {
        te: "రియల్ ఎస్టేట్",
        en: "Real estate",
      },
      format: {
        te: "వివరణ",
        en: "Explainer",
      },
      questions: [
        { te: "EC లో తనఖా కనిపిస్తే తర్వాత ఏం చూడాలి?", en: "The EC shows a mortgage. What do I check next?" },
        { te: "ఈ లేఅవుట్‌కు అనుమతి ఉందని ఎలా తెలుస్తుంది?", en: "How do I know this layout is approved?" },
      ],
    },
    {
      weekday: 4,
      day: {
        te: "గురువారం",
        en: "Thursday",
      },
      title: {
        te: "కెరీర్ క్రియేటర్స్",
        en: "Career Creaters",
      },
      summary: {
        te: "నైపుణ్యాలు, AI, ఉద్యోగ అవకాశాలపై సంభాషణలు.",
        en: "Conversations on skills, AI and where the jobs are.",
      },
      subject: {
        te: "కెరీర్స్",
        en: "Careers",
      },
      format: {
        te: "ఇంటర్వ్యూ",
        en: "Interview",
      },
      questions: [
        { te: "అనుభవం లేకుండా మొదటి ఇంటర్వ్యూలో ఏం చూపించాలి?", en: "What do I show at my first interview, with no experience?" },
        { te: "నా ఉద్యోగంలో AI ఏం మారుస్తుంది?", en: "What will AI change in my job?" },
      ],
    },
    {
      weekday: 5,
      day: {
        te: "శుక్రవారం",
        en: "Friday",
      },
      title: {
        te: "సంపద కథలు",
        en: "Sampada Kathalu",
      },
      summary: {
        te: "చిన్నగా మొదలుపెట్టిన తెలుగు వ్యవస్థాపకులు, పెట్టుబడిదారుల ప్రయాణాలు.",
        en: "Telugu founders and investors who started small.",
      },
      subject: {
        te: "అన్ని రంగాలు",
        en: "All subjects",
      },
      format: {
        te: "కథ",
        en: "Story",
      },
      questions: [
        {
          te: "చిన్న ఊరి నుంచి మొదలుపెట్టినవారు మొదటి పెట్టుబడి ఎలా సమకూర్చుకున్నారు?",
          en: "How did founders from small towns find their first capital?",
        },
        { te: "నష్టం వచ్చినప్పుడు వారు ఏం చేశారు?", en: "What did they do when they lost money?" },
      ],
    },
    {
      weekday: 6,
      day: {
        te: "శనివారం",
        en: "Saturday",
      },
      title: {
        te: "లైవ్ డెస్క్",
        en: "Live Desk",
      },
      summary: {
        te: "వారం పరిణామాలపై ప్రత్యక్ష విశ్లేషణ, మీ ప్రశ్నలకు సమాధానాలు.",
        en: "The week explained live, with your questions answered.",
      },
      subject: {
        te: "అన్ని రంగాలు",
        en: "All subjects",
      },
      format: {
        te: "లైవ్",
        en: "Live",
      },
      questions: [
        { te: "ఈ వారం RBI నిర్ణయం నా EMIని ఎలా మారుస్తుంది?", en: "What does this week's RBI decision do to my EMI?" },
        { te: "బడ్జెట్‌లో నాకు వర్తించేది ఏమిటి?", en: "What in the Budget applies to me?" },
      ],
    },
    {
      weekday: 0,
      day: {
        te: "ఆదివారం",
        en: "Sunday",
      },
      title: {
        te: "మీ ఊళ్లో TWC",
        en: "TWC in your town",
      },
      summary: {
        te: "వర్క్‌షాప్‌లు, సెమినార్లు, జాబ్ డ్రైవ్‌లు.",
        en: "Workshops, seminars and job drives.",
      },
      subject: {
        te: "అన్ని రంగాలు",
        en: "All subjects",
      },
      format: {
        te: "ఈవెంట్",
        en: "Event",
      },
    },
  ],
  today: {
    te: "ఈ రోజు",
    en: "Today",
  },
};
