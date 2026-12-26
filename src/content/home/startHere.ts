import type { StartHereContent } from "@/types/content";

/** "Start here": pick a situation, see what to learn first and which show to watch. */
export const START_HERE: StartHereContent = {
  title: {
    te: "మీరు ఇప్పుడు ఏ దశలో ఉన్నారు?",
    en: "Where are you right now?",
  },
  intro: {
    te: "మీ పరిస్థితిని ఎంచుకోండి. ముందు ఏం తెలుసుకోవాలో, ఏ కార్యక్రమం చూడాలో చూపిస్తాం.",
    en: "Pick your situation. We show what to learn first and which show to watch.",
  },
  panelTitle: {
    te: "ముందు ఈ మూడు తెలుసుకోండి",
    en: "Learn these three first",
  },
  showLabel: {
    te: "మీకు సరిపోయే కార్యక్రమం",
    en: "The show for you",
  },
  disclaimer: {
    te: "ఇది అందరికీ వర్తించే సాధారణ అవగాహన. మీ వ్యక్తిగత పరిస్థితికి ఇచ్చే సలహా కాదు.",
    en: "This is general education for everyone. It is not advice for your personal situation.",
  },
  paths: [
    {
      situation: {
        te: "మొదటి జీతం అందుకున్నాను",
        en: "I just got my first salary",
      },
      lessons: [
        {
          te: "ఖర్చుల లెక్క, నెలనెలా పొదుపు అలవాటు",
          en: "Tracking spending and a monthly saving habit",
        },
        {
          te: "అత్యవసర నిధి, ఆరోగ్య బీమా",
          en: "An emergency fund and health cover",
        },
        {
          te: "SIP అంటే ఏమిటి, ఎలా పనిచేస్తుంది",
          en: "What a SIP is and how it works",
        },
      ],
      show: {
        te: "మార్కెట్ పాఠశాల",
        en: "Market School",
      },
      day: {
        te: "సోమవారం",
        en: "Monday",
      },
    },
    {
      situation: {
        te: "కుటుంబం, గృహ రుణం ఉన్నాయి",
        en: "I have a family and a home loan",
      },
      lessons: [
        {
          te: "టర్మ్, ఆరోగ్య బీమా సరిపోతుందా",
          en: "Whether your term and health cover is enough",
        },
        {
          te: "గృహ రుణం వడ్డీ భారం ఎలా తగ్గుతుంది",
          en: "How home loan interest comes down",
        },
        {
          te: "పిల్లల చదువు కోసం దీర్ఘకాల పొదుపు",
          en: "Long-term saving for children's education",
        },
      ],
      show: {
        te: "మనీ మాట",
        en: "Money Maata",
      },
      day: {
        te: "మంగళవారం",
        en: "Tuesday",
      },
    },
    {
      situation: {
        te: "భూమి లేదా ఇల్లు కొనాలి",
        en: "I want to buy land or a home",
      },
      lessons: [
        {
          te: "EC, లింక్ డాక్యుమెంట్లు ఎలా చదవాలి",
          en: "How to read an EC and link documents",
        },
        {
          te: "RERA, లేఅవుట్ అనుమతులు",
          en: "RERA and layout approvals",
        },
        {
          te: "ప్రీ-లాంచ్ ఆఫర్లలో దాగిన ప్రమాదాలు",
          en: "The risks hidden in pre-launch offers",
        },
      ],
      show: {
        te: "భూమి భద్రం",
        en: "Bhoomi Bhadram",
      },
      day: {
        te: "బుధవారం",
        en: "Wednesday",
      },
    },
    {
      situation: {
        te: "వ్యాపారం లేదా వ్యవసాయ ఆదాయం",
        en: "My income is from business or farming",
      },
      lessons: [
        {
          te: "వ్యాపార డబ్బు, ఇంటి డబ్బు వేరుగా ఉంచడం",
          en: "Keeping business money and household money apart",
        },
        {
          te: "ఆదాయం నిలకడగా లేనప్పుడు పొదుపు",
          en: "Saving when income is uneven",
        },
        {
          te: "బంగారం, చీటీలు, FD: దేని పాత్ర ఏమిటి",
          en: "Gold, chits and FDs: what each is for",
        },
      ],
      show: {
        te: "సంపద కథలు",
        en: "Sampada Kathalu",
      },
      day: {
        te: "శుక్రవారం",
        en: "Friday",
      },
    },
    {
      situation: {
        te: "చదువు అయింది, ఉద్యోగం కావాలి",
        en: "I've finished studying and need a job",
      },
      lessons: [
        {
          te: "కంపెనీలు అడుగుతున్న నైపుణ్యాలు",
          en: "The skills employers are asking for",
        },
        {
          te: "AI సాధనాలతో పని నేర్చుకోవడం",
          en: "Learning to work with AI tools",
        },
        {
          te: "నకిలీ ఉద్యోగ ఆఫర్లను గుర్తించడం",
          en: "Spotting fake job offers",
        },
      ],
      show: {
        te: "కెరీర్ క్రియేటర్స్",
        en: "Career Creaters",
      },
      day: {
        te: "గురువారం",
        en: "Thursday",
      },
    },
    {
      situation: {
        te: "రిటైర్మెంట్ దగ్గరపడింది",
        en: "Retirement is close",
      },
      lessons: [
        {
          te: "నెలవారీ ఆదాయ మార్గాలు",
          en: "Ways to create a monthly income",
        },
        {
          te: "ఆరోగ్య ఖర్చులకు సిద్ధపడటం",
          en: "Preparing for health costs",
        },
        {
          te: "వీలునామా, నామినీ వివరాలు",
          en: "Wills and nominee details",
        },
      ],
      show: {
        te: "మనీ మాట",
        en: "Money Maata",
      },
      day: {
        te: "మంగళవారం",
        en: "Tuesday",
      },
    },
  ],
};
