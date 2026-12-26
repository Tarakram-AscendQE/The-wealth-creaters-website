import type { EventsContent } from "@/types/content";

/** Events and the event-interest form. */
export const EVENTS: EventsContent = {
  title: {
    te: "మీ ఊళ్లో కలుద్దాం.",
    en: "Let's meet in your town.",
  },
  intro: {
    te: "తెరపై విన్నది ప్రత్యక్షంగా నేర్చుకుంటే ఇంకా బాగా అర్థమవుతుంది. తెలంగాణ, ఆంధ్రప్రదేశ్ నగరాల్లో వర్క్‌షాప్‌లు, సెమినార్లు నిర్వహిస్తాం.",
    en: "What you hear on screen lands better in a room. We run workshops and seminars in cities across Telangana and Andhra Pradesh.",
  },
  kinds: [
    {
      title: {
        te: "ఇన్వెస్టర్ అవగాహన వర్క్‌షాప్",
        en: "Investor awareness workshop",
      },
      summary: {
        te: "మార్కెట్ ప్రాథమిక అంశాలు, రిస్క్, మోసాల నుంచి రక్షణ.",
        en: "Market basics, risk, and protecting yourself from fraud.",
      },
    },
    {
      title: {
        te: "ఇల్లు కొనేవారి సెమినార్",
        en: "Home buyers' seminar",
      },
      summary: {
        te: "పత్రాల తనిఖీ, గృహ రుణం, RERA కింద మీ హక్కులు.",
        en: "Document checks, home loans, and your rights under RERA.",
      },
    },
    {
      title: {
        te: "కెరీర్, AI సదస్సు, జాబ్ డ్రైవ్",
        en: "Careers and AI meet, with a job drive",
      },
      summary: {
        te: "నైపుణ్య శిక్షణ, ఇంటర్న్‌షిప్‌లు, ప్లేస్‌మెంట్ అవకాశాలు.",
        en: "Skill training, internships and placement openings.",
      },
    },
  ],
  cityLine: {
    te: "హైదరాబాద్, వరంగల్, కరీంనగర్, ఖమ్మం, విజయవాడ, విశాఖపట్నం, గుంటూరు, తిరుపతి, రాజమహేంద్రవరం.",
    en: "Hyderabad, Warangal, Karimnagar, Khammam, Vijayawada, Visakhapatnam, Guntur, Tirupati, Rajamahendravaram.",
  },
  sampleNote: {
    te: "నమూనా నగరాల జాబితా. తేదీలు, వేదికలు త్వరలో.",
    en: "Sample city list. Dates and venues to follow.",
  },
  form: {
    title: {
      te: "మీ నగరంలో ఈవెంట్ ఉన్నప్పుడు తెలియజేస్తాం",
      en: "We'll tell you when an event comes to your city",
    },
    name: {
      label: {
        te: "మీ పేరు",
        en: "Your name",
      },
      error: {
        te: "మీ పేరు రాయండి.",
        en: "Enter your name.",
      },
    },
    phone: {
      label: {
        te: "మొబైల్ నంబర్",
        en: "Mobile number",
      },
      error: {
        te: "10 అంకెల మొబైల్ నంబర్ రాయండి.",
        en: "Enter a 10-digit mobile number.",
      },
      placeholder: "98XXXXXXXX",
    },
    city: {
      label: {
        te: "మీ నగరం",
        en: "Your city",
      },
      error: {
        te: "మీ నగరం ఎంచుకోండి.",
        en: "Choose your city.",
      },
      placeholder: {
        te: "నగరం ఎంచుకోండి",
        en: "Choose a city",
      },
      options: [
        {
          te: "హైదరాబాద్",
          en: "Hyderabad",
        },
        {
          te: "వరంగల్",
          en: "Warangal",
        },
        {
          te: "కరీంనగర్",
          en: "Karimnagar",
        },
        {
          te: "ఖమ్మం",
          en: "Khammam",
        },
        {
          te: "విజయవాడ",
          en: "Vijayawada",
        },
        {
          te: "విశాఖపట్నం",
          en: "Visakhapatnam",
        },
        {
          te: "గుంటూరు",
          en: "Guntur",
        },
        {
          te: "తిరుపతి",
          en: "Tirupati",
        },
        {
          te: "రాజమహేంద్రవరం",
          en: "Rajamahendravaram",
        },
        {
          te: "వేరే నగరం",
          en: "Another city",
        },
      ],
    },
    topic: {
      label: {
        te: "మీకు ఏ అంశంపై ఆసక్తి?",
        en: "What interests you most?",
      },
      options: [
        {
          te: "స్టాక్ మార్కెట్లు",
          en: "Stock markets",
        },
        {
          te: "పర్సనల్ ఫైనాన్స్",
          en: "Personal finance",
        },
        {
          te: "రియల్ ఎస్టేట్",
          en: "Real estate",
        },
        {
          te: "కెరీర్స్",
          en: "Careers",
        },
      ],
    },
    consent: {
      te: "ఈవెంట్ల సమాచారం కోసం TWC నన్ను ఫోన్ లేదా వాట్సాప్ ద్వారా సంప్రదించవచ్చు. నా వివరాలను ఇతరులకు ఇవ్వరు.",
      en: "TWC may contact me by phone or WhatsApp about events. My details will not be shared with anyone else.",
    },
    submit: {
      te: "నా పేరు నమోదు చేయండి",
      en: "Register my interest",
    },
    messages: {
      invalid: {
        te: "గుర్తు పెట్టిన వివరాలు సరిచేయండి.",
        en: "Fix the marked details.",
      },
      consent: {
        te: "మిమ్మల్ని సంప్రదించడానికి అనుమతి ఇవ్వండి.",
        en: "Tick the box so we may contact you.",
      },
      sending: {
        te: "పంపుతున్నాం…",
        en: "Sending…",
      },
      sent: {
        te: "మీ పేరు నమోదైంది. మీ నగరంలో ఈవెంట్ ఉన్నప్పుడు తెలియజేస్తాం.",
        en: "You are registered. We will tell you when an event comes to your city.",
      },
      failed: {
        te: "పంపడం కుదరలేదు. కొద్దిసేపటి తర్వాత మళ్లీ ప్రయత్నించండి.",
        en: "That did not go through. Please try again in a little while.",
      },
      notConnected: {
        te: "ఫారం సరిగా నిండింది. ఇది ఇంకా TWC బృందానికి కనెక్ట్ కాలేదు, మీ వివరాలు ఎక్కడికీ పంపలేదు.",
        en: "The form is filled in correctly. It is not yet connected to the TWC team, and nothing was sent.",
      },
    },
  },
};
