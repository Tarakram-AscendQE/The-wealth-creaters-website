/** Links from page to page: the home page's guide to the site, and where each page leads next. */
import { ROUTES, SECTIONS } from "@/constants/routes";
import type { Localized, PageLinksContent } from "@/types/content";
import { PAGE_NAMES } from "./site";

export const SITE_GUIDE: PageLinksContent = {
  title: { te: "మీకు కావాల్సిన చోటికే వెళ్లండి.", en: "Go straight to what you need." },
  links: [
    {
      href: ROUTES.start,
      name: PAGE_NAMES.start,
      text: {
        te: "మీ పరిస్థితికి ముందు తెలుసుకోవాల్సిన మూడు విషయాలు, తరచూ వినే పదాల అర్థాలు, పొదుపు లెక్క.",
        en: "Three things to learn first in your situation, common words explained, and a savings calculator.",
      },
    },
    {
      href: ROUTES.subjects,
      name: PAGE_NAMES.subjects,
      text: {
        te: "స్టాక్ మార్కెట్లు, పర్సనల్ ఫైనాన్స్, రియల్ ఎస్టేట్, కెరీర్స్. ఒక్కోదానిలో ఏం నేర్చుకోవాలి, ఏం అడగాలి.",
        en: "Stock markets, personal finance, real estate and careers: what to learn in each, and what to ask.",
      },
    },
    {
      href: ROUTES.shows,
      name: PAGE_NAMES.shows,
      text: {
        te: "వారంలో ఏ రోజు ఏ కార్యక్రమం ఉంటుంది, మీ ప్రశ్న ఎందులోకి వస్తుంది.",
        en: "What is on each day of the week, and which show takes your question.",
      },
    },
    {
      href: ROUTES.pledge,
      name: PAGE_NAMES.pledge,
      text: {
        te: "మేము రాసి ఇచ్చిన ఎనిమిది మాటలు, ఆఫర్ మోసమో కాదో చూసే జాబితా, డబ్బు పోతే వెంటనే చేయాల్సినవి.",
        en: "Our eight written promises, a checklist for spotting a scam, and what to do at once if you lose money.",
      },
    },
    {
      href: ROUTES.events,
      name: PAGE_NAMES.events,
      text: {
        te: "మీ నగరంలో వర్క్‌షాప్‌లు, సెమినార్లు, జాబ్ డ్రైవ్‌లు. పేరు నమోదు చేసుకునే ఫారం కూడా ఇక్కడే.",
        en: "Workshops, seminars and job drives in your city, with the form to register your interest.",
      },
    },
  ],
};

const NEXT: Localized = { te: "తర్వాత ఎక్కడికి?", en: "Where to next?" };

export const NEXT_PAGES = {
  start: {
    title: NEXT,
    links: [
      {
        href: ROUTES.subjects,
        name: PAGE_NAMES.subjects,
        text: {
          te: "ఇక్కడ చదివిన విషయాలను రంగాల వారీగా మరింత లోతుగా చూడండి.",
          en: "Take what you read here further, one subject at a time.",
        },
      },
      {
        href: ROUTES.shows,
        name: PAGE_NAMES.shows,
        text: {
          te: "మీకు సరిపోయే కార్యక్రమం ఏ రోజు ఉంటుందో వారపు పట్టికలో చూడండి.",
          en: "Find the day of the show that suits you in the weekly guide.",
        },
      },
    ],
  },
  subjects: {
    title: NEXT,
    links: [
      {
        href: ROUTES.essays,
        name: PAGE_NAMES.essays,
        text: {
          te: "ఒక్కో విషయంపై మా బృందం వివరంగా రాసినవి, తెలుగులో, ఇంగ్లీష్‌లో.",
          en: "Our team's longer pieces on single topics, in Telugu and in English.",
        },
      },
      {
        href: ROUTES.events,
        name: PAGE_NAMES.events,
        text: {
          te: "ఇవే అంశాలను ఎదురుగా కూర్చుని నేర్చుకోవాలనుకుంటే.",
          en: "If you would rather learn the same things face to face.",
        },
      },
    ],
  },
  shows: {
    title: NEXT,
    links: [
      {
        href: ROUTES.start,
        name: PAGE_NAMES.start,
        text: {
          te: "ఏ కార్యక్రమం చూడాలో తెలియకపోతే, మీ పరిస్థితి నుంచి మొదలుపెట్టండి.",
          en: "Not sure which show to watch? Begin with your own situation.",
        },
      },
      {
        href: ROUTES.pledge,
        name: PAGE_NAMES.pledge,
        text: {
          te: "స్పాన్సర్లు, అతిథులు, తప్పుల గురించి మేము రాసి ఇచ్చిన మాటలు.",
          en: "What we have promised in writing about sponsors, guests and mistakes.",
        },
      },
    ],
  },
  pledge: {
    title: NEXT,
    links: [
      {
        href: `${ROUTES.home}#${SECTIONS.questions}`,
        name: { te: "మీరు అడగాలనుకునే ప్రశ్నలు", en: "The questions you want to ask" },
        text: {
          te: "మా ఆదాయం, మీ ఫోన్ నంబర్, కార్యక్రమాల గురించి నేరుగా జవాబులు.",
          en: "Straight answers about our income, your phone number and the shows.",
        },
      },
      {
        href: ROUTES.start,
        name: PAGE_NAMES.start,
        text: {
          te: "మోసాన్ని గుర్తించడం తెలిసింది. ఇక మీ డబ్బు గురించి తెలుసుకోండి.",
          en: "You know how to spot a scam. Now learn about your own money.",
        },
      },
    ],
  },
  events: {
    title: NEXT,
    links: [
      {
        href: `${ROUTES.home}#${SECTIONS.partners}`,
        name: { te: "మాతో కలిసి పనిచేయండి", en: "Work with us" },
        text: {
          te: "మీ కాలేజీలో, కంపెనీలో, నగరంలో ఒక ఈవెంట్ నిర్వహించాలనుకుంటే.",
          en: "If you would like an event at your college, your company or in your city.",
        },
      },
      {
        href: ROUTES.shows,
        name: PAGE_NAMES.shows,
        text: {
          te: "మీ నగరానికి ఈవెంట్ వచ్చేలోపు, వారమంతా చూడగలిగేవి.",
          en: "What you can watch all week until an event comes to your city.",
        },
      },
    ],
  },
} as const satisfies Record<string, PageLinksContent>;
