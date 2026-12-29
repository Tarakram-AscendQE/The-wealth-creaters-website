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
      audience: {
        te: "ఇప్పటివరకు పెట్టుబడి పెట్టనివారు, ఒకసారి నష్టపోయి ఈసారి తెలుసుకుని మొదలుపెట్టాలనుకునేవారు.",
        en: "People who have never invested, and people who lost money once and want to understand before starting again.",
      },
      questions: [
        { te: "షేర్ కొన్నప్పుడు నిజంగా ఏం జరుగుతుంది?", en: "What really happens when I buy a share?" },
        { te: "నేను ఎంత రిస్క్ తట్టుకోగలను?", en: "How much risk can I carry?" },
        { te: "గ్రూప్‌లో వచ్చిన ఆఫర్ నిజమో కాదో ఎలా తెలుస్తుంది?", en: "How do I tell whether an offer from a group is real?" },
      ],
      prepare: {
        te: "మీ ప్రశ్నలు రాసుకుని రండి. బ్యాంక్, డీమ్యాట్ వివరాలు తీసుకురావద్దు, వాటి అవసరం ఉండదు.",
        en: "Bring your questions in writing. Leave bank and demat details at home, as nobody will need them.",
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
      audience: { te: "మొదటి ఇల్లు లేదా ప్లాట్ కొనాలనుకునే కుటుంబాలు.", en: "Families planning to buy their first home or plot." },
      questions: [
        { te: "అడ్వాన్స్ ఇచ్చే ముందు ఏ పత్రాలు అడగాలి?", en: "Which papers do I ask for before paying an advance?" },
        { te: "నా ఆదాయం ఎంత రుణం మోయగలదు?", en: "How much of a loan can my income carry?" },
        { te: "ప్రాజెక్ట్ ఆలస్యమైతే RERA కింద నేను ఏం చేయవచ్చు?", en: "If the project is late, what can I do under RERA?" },
      ],
      prepare: {
        te: "మీరు చూస్తున్న ప్రాజెక్ట్ పేరు, RERA నంబర్ రాసుకుని రండి. అసలు పత్రాలు ఇంట్లోనే ఉంచండి.",
        en: "Note down the name and RERA number of the project you are considering. Leave original papers at home.",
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
      audience: {
        te: "చదువు పూర్తి చేస్తున్న విద్యార్థులు, ఉద్యోగం మారాలనుకునేవారు.",
        en: "Students finishing their studies, and people who want to change jobs.",
      },
      questions: [
        { te: "నా చదువుకు ఏ ఉద్యోగాలు సరిపోతాయి?", en: "Which jobs suit what I studied?" },
        { te: "AI సాధనాలను పనిలో ఎలా వాడాలి?", en: "How do I use AI tools at work?" },
        { te: "ఇంటర్వ్యూలో నా పనిని ఎలా చూపించాలి?", en: "How do I show my work in an interview?" },
      ],
      prepare: {
        te: "రెజ్యూమె ప్రతులు కొన్ని, మీరు చేసిన ఒక పని చూపించడానికి తెచ్చుకోండి. ఉద్యోగ హామీ ఉండదు, దానికి రుసుమూ ఉండదు.",
        en: "Carry a few copies of your résumé and one piece of work you have done. No job is guaranteed, and no fee is charged for one.",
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
