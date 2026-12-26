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
          name: { te: "ఖర్చుల లెక్క, నెలనెలా పొదుపు అలవాటు", en: "Tracking spending and a monthly saving habit" },
          explanation: {
            te: "ఒక నెల పాటు ప్రతి ఖర్చూ రాసుకోండి. జీతం రాగానే పొదుపు పక్కన పెట్టి, మిగిలినది ఖర్చు చేయండి. ఎంత అనేదాని కన్నా ప్రతి నెలా చేయడం ముఖ్యం.",
            en: "Write down every expense for one month. Set the saving aside on payday and spend what is left. Doing it every month matters more than the amount.",
          },
        },
        {
          name: { te: "అత్యవసర నిధి, ఆరోగ్య బీమా", en: "An emergency fund and health cover" },
          explanation: {
            te: "ఉద్యోగం ఆగినా, ఆసుపత్రి ఖర్చు వచ్చినా అప్పు చేయకుండా కాపాడేవి ఇవి. అత్యవసర నిధి అంటే కొన్ని నెలల ఇంటి ఖర్చులకు సరిపడే డబ్బు, వెంటనే తీసుకోగలిగే చోట.",
            en: "These two keep a lost job or a hospital bill from turning into debt. An emergency fund is a few months of household expenses, kept where you can reach it at once.",
          },
        },
        {
          name: { te: "SIP అంటే ఏమిటి, ఎలా పనిచేస్తుంది", en: "What a SIP is and how it works" },
          explanation: {
            te: "మ్యూచువల్ ఫండ్‌లో క్రమం తప్పకుండా ఒకే మొత్తం పెట్టే పద్ధతి ఇది. అది ఒక పథకం కాదు, లాభానికి హామీ కూడా కాదు. దాని విలువ మార్కెట్‌తో పాటు పెరుగుతుంది, తగ్గుతుంది.",
            en: "It is a way of putting a fixed sum into a mutual fund at regular intervals. It is not a product in itself and it guarantees nothing: the value rises and falls with the market.",
          },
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
          name: { te: "టర్మ్, ఆరోగ్య బీమా సరిపోతుందా", en: "Whether your term and health cover is enough" },
          explanation: {
            te: "మీరు లేనప్పుడు ఇంటి ఖర్చులు, మిగిలిన రుణం, పిల్లల చదువును టర్మ్ బీమా మొత్తం మోయగలగాలి. ఆరోగ్య బీమాలో గది అద్దె పరిమితి, వెయిటింగ్ పీరియడ్ చదవండి.",
            en: "Term cover should be able to carry the household expenses, the remaining loan and the children's education without you. In a health policy, read the room-rent limit and the waiting period.",
          },
        },
        {
          name: { te: "గృహ రుణం వడ్డీ భారం ఎలా తగ్గుతుంది", en: "How home loan interest comes down" },
          explanation: {
            te: "దీర్ఘకాల రుణంలో మొదటి సంవత్సరాల EMIలో ఎక్కువ భాగం వడ్డీకే వెళుతుంది. అప్పుడు కట్టే అదనపు మొత్తం అసలును తగ్గిస్తుంది, అందుకే ఆలస్యంగా కట్టినదాని కన్నా ఎక్కువ వడ్డీ ఆదా చేస్తుంది.",
            en: "In the early years of a long loan, most of each EMI goes to interest. An extra payment made then reduces the principal, so it saves more interest than the same payment made later.",
          },
        },
        {
          name: { te: "పిల్లల చదువు కోసం దీర్ఘకాల పొదుపు", en: "Long-term saving for children's education" },
          explanation: {
            te: "డబ్బు ఏ సంవత్సరంలో కావాలో ముందు రాసుకోండి. ఎక్కువ కాలం ఉంటే పొదుపు పెరగడానికి సమయం ఉంటుంది. అవసరం దగ్గరపడే కొద్దీ ఆ డబ్బును రిస్క్‌కు దూరంగా ఉంచాలి.",
            en: "Start from the year the money is needed. A long gap gives savings time to grow. As the date comes closer, that money belongs further from risk.",
          },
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
          name: { te: "EC, లింక్ డాక్యుమెంట్లు ఎలా చదవాలి", en: "How to read an EC and link documents" },
          explanation: {
            te: "ఆస్తిపై రిజిస్టర్ అయిన అమ్మకాలు, తనఖాలు EC చూపిస్తుంది. ఆస్తి ఒకరి నుంచి ఒకరికి ఎలా వచ్చిందో లింక్ డాక్యుమెంట్లు చూపిస్తాయి. రెండింటిలో పేర్లు, సర్వే నంబర్లు, విస్తీర్ణం కలవాలి.",
            en: "An EC lists the sales and mortgages registered on a property. Link documents show how it passed from owner to owner. Names, survey numbers and extent should agree across both.",
          },
        },
        {
          name: { te: "RERA, లేఅవుట్ అనుమతులు", en: "RERA and layout approvals" },
          explanation: {
            te: "ప్రాజెక్ట్ RERA నంబర్‌ను మీ రాష్ట్ర RERA వెబ్‌సైట్‌లో మీరే వెతకండి. లేఅవుట్ అనుమతి వేరే విషయం, దాన్ని HMDA లేదా DTCP వంటి సంస్థ ఇస్తుంది. బ్రోచర్‌లో రాసి ఉంటే సరిపోదు.",
            en: "Look up the project's RERA number yourself on your state's RERA website. Layout approval is a separate matter, given by an authority such as HMDA or DTCP. A line in a brochure proves neither.",
          },
        },
        {
          name: { te: "ప్రీ-లాంచ్ ఆఫర్లలో దాగిన ప్రమాదాలు", en: "The risks hidden in pre-launch offers" },
          explanation: {
            te: "తక్కువ ధర చెప్పేటప్పటికి అనుమతులు వచ్చి ఉండకపోవచ్చు. అనుమతి ఆగితే మీ డబ్బు కూడా ఆగుతుంది. RERA రిజిస్ట్రేషన్ కావాల్సిన ప్రాజెక్ట్‌ను, అది లేకుండా ప్రచారం చేయడానికి, అమ్మడానికి చట్టం ఒప్పుకోదు.",
            en: "The low price is often quoted before the approvals exist. If an approval stalls, so does your money. A project that needs RERA registration cannot lawfully be advertised or sold without it.",
          },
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
          name: { te: "వ్యాపార డబ్బు, ఇంటి డబ్బు వేరుగా ఉంచడం", en: "Keeping business money and household money apart" },
          explanation: {
            te: "రెండింటికీ వేర్వేరు బ్యాంక్ ఖాతాలు పెట్టండి. ఇంటి ఖర్చులకు ప్రతి నెలా ఒక నిర్ణీత మొత్తం తీసుకోండి. అప్పుడే వ్యాపారం నిజంగా లాభంలో ఉందో లేదో కనబడుతుంది.",
            en: "Use separate bank accounts and draw a fixed sum for the house each month. Only then can you see whether the business is really making a profit.",
          },
        },
        {
          name: { te: "ఆదాయం నిలకడగా లేనప్పుడు పొదుపు", en: "Saving when income is uneven" },
          explanation: {
            te: "మంచి నెలలు, పంట డబ్బు వచ్చిన నెలలు మిగతా నెలలను మోయాలి. ఏడాది ఇంటి ఖర్చు ఎంతో లెక్కించి, ఆదాయం వచ్చినప్పుడే ఆ మొత్తాన్ని పక్కన పెట్టండి.",
            en: "Good months, and the months when crop money arrives, have to carry the rest. Work out a year's household expenses, and set that sum aside when the income comes in.",
          },
        },
        {
          name: { te: "బంగారం, చీటీలు, FD: దేని పాత్ర ఏమిటి", en: "Gold, chits and FDs: what each is for" },
          explanation: {
            te: "FD నిర్ణీత వడ్డీ ఇస్తుంది. బంగారం ధర పెరుగుతుంది, తగ్గుతుంది. చీటీలో పొదుపూ అప్పూ కలిసి ఉంటాయి, దాన్ని నడిపేవారిపై చాలా ఆధారపడి ఉంటుంది. ఆ చీటీ రిజిస్టర్ అయిందో లేదో ముందే చూడండి.",
            en: "An FD pays a fixed rate. The price of gold goes up and down. A chit is part saving and part borrowing, and much depends on who runs it, so check first that the chit is registered.",
          },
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
          name: { te: "కంపెనీలు అడుగుతున్న నైపుణ్యాలు", en: "The skills employers are asking for" },
          explanation: {
            te: "మీకు కావాల్సిన ఉద్యోగానికి వచ్చిన ఇరవై ప్రకటనలు చదవండి. పదే పదే కనిపించే నైపుణ్యాలే మీరు నేర్చుకోవాల్సిన జాబితా. వాటితో ఒక చిన్న ప్రాజెక్ట్ పూర్తి చేస్తే, సర్టిఫికెట్‌తో పాటు చూపించడానికి పని ఉంటుంది.",
            en: "Read twenty openings for the job you want. The skills that keep appearing are your study list. Finish one small project with them, so that you have work to show along with a certificate.",
          },
        },
        {
          name: { te: "AI సాధనాలతో పని నేర్చుకోవడం", en: "Learning to work with AI tools" },
          explanation: {
            te: "మీ రంగంలో రోజూ చేసే ఒక పనిని AI సాధనంతో చేసి చూడండి. అది ఇచ్చిన జవాబును సరిచూడటం, తప్పును పట్టుకోవడం కూడా నైపుణ్యమే.",
            en: "Take one everyday task in your field and try it with an AI tool. Checking its answer, and catching the mistake, is part of the skill.",
          },
        },
        {
          name: { te: "నకిలీ ఉద్యోగ ఆఫర్లను గుర్తించడం", en: "Spotting fake job offers" },
          explanation: {
            te: "ఇంటర్వ్యూ లేకుండా ఆఫర్ లెటర్, కంపెనీ సొంతం కాని ఈమెయిల్ చిరునామా, రిజిస్ట్రేషన్ లేదా శిక్షణ రుసుము: ఇవన్నీ హెచ్చరికలు. ఆ ఖాళీ కంపెనీ సొంత వెబ్‌సైట్‌లో ఉందో లేదో చూడండి.",
            en: "An offer letter without an interview, an email address that is not the company's own, a registration or training fee: each is a warning. Look for the opening on the company's own website.",
          },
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
          name: { te: "నెలవారీ ఆదాయ మార్గాలు", en: "Ways to create a monthly income" },
          explanation: {
            te: "పెన్షన్, వడ్డీ, అద్దె, పొదుపు నుంచి క్రమంగా తీసుకునే మొత్తం: వీటిని కలిపి నెల ఖర్చుతో పోల్చండి. ధరలు పెరుగుతూ ఉంటాయి కాబట్టి, ఆదాయంలో కొంత భాగమైనా పెరిగేలా ఉండాలి.",
            en: "Add up pension, interest, rent and a steady withdrawal from savings, and compare the total with your monthly expenses. Prices keep rising, so at least part of the income has to be able to rise too.",
          },
        },
        {
          name: { te: "ఆరోగ్య ఖర్చులకు సిద్ధపడటం", en: "Preparing for health costs" },
          explanation: {
            te: "వయసు పెరిగే కొద్దీ ఆరోగ్య బీమా తీసుకోవడం కష్టమవుతుంది, ప్రీమియం పెరుగుతుంది. ఉద్యోగం ద్వారా వచ్చిన బీమా రిటైర్మెంట్‌తో ఆగిపోవచ్చు. బీమా చెల్లించని ఖర్చులకు వేరే నిధి ఉంచండి.",
            en: "Health cover gets harder to buy and dearer with age, and cover from an employer may end with the job. Keep a separate sum for the costs a policy does not pay.",
          },
        },
        {
          name: { te: "వీలునామా, నామినీ వివరాలు", en: "Wills and nominee details" },
          explanation: {
            te: "చాలా సందర్భాల్లో నామినీ డబ్బు అందుకునే వ్యక్తి మాత్రమే, యజమాని కాదు. ఆస్తి ఎవరికి చెందాలో వీలునామా చెబుతుంది. అన్ని ఖాతాల్లో నామినీ పేరు ఉందో లేదో ఒకసారి చూడండి.",
            en: "In most cases a nominee receives the money but does not become its owner. A will says who should own it. Check once that every account names a nominee.",
          },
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
