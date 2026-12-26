import { SUBJECT_NAMES } from "@/constants/subjects";
import type { SubjectsContent } from "@/types/content";

/** The four subjects: what there is to learn in each, and what to ask before deciding. */
export const SUBJECTS: SubjectsContent = {
  title: {
    te: "మీ డబ్బు, మీ ఆస్తి, మీ కెరీర్. నాలుగు రంగాల్లో స్పష్టత.",
    en: "Your money, your property, your career. Clarity across four subjects.",
  },
  intro: {
    te: "ప్రతి రంగంలో ఏం నేర్చుకోవాలో, నిర్ణయం తీసుకునే ముందు ఏం అడగాలో ఇక్కడ ఉంది. మీకు అవసరమైన రంగం నుంచి మొదలుపెట్టండి.",
    en: "What there is to learn in each subject, and what to ask before you decide. Begin with the one you need.",
  },
  questionsTitle: { te: "నిర్ణయం ముందు మిమ్మల్ని మీరు అడగండి", en: "Ask yourself before you decide" },
  essays: { te: "ఈ రంగంపై వ్యాసాలు చదవండి", en: "Read essays on this subject" },
  subjects: [
    {
      id: "stock-markets",
      name: SUBJECT_NAMES["stock-markets"],
      summary: {
        te: "ఇన్వెస్టింగ్, ట్రేడింగ్‌పై మొదటి మెట్టు నుంచి అవగాహన. ఏది కొనాలో చెప్పము. ఎలా ఆలోచించాలో నేర్పుతాం.",
        en: "Investing and trading, explained from the first step. We won't tell you what to buy. We teach you how to think.",
      },
      note: {
        te: "మేము SEBI రిజిస్టర్డ్ సలహాదారులం కాదు. ఇది అవగాహన కోసమే.",
        en: "We are not SEBI-registered advisers. This is education only.",
      },
      topics: [
        {
          name: { te: "మార్కెట్ ఎలా పనిచేస్తుంది", en: "How the market works" },
          explanation: {
            te: "షేర్ ధరను కొనేవారు, అమ్మేవారు కలిసి నిర్ణయిస్తారు. మీ ఆర్డర్ బ్రోకర్ ద్వారా ఎక్స్ఛేంజ్‌కు వెళుతుంది. అవతలి వైపు నుంచి సరిపోయే ఆర్డర్ ఉన్నప్పుడే లావాదేవీ జరుగుతుంది.",
            en: "Buyers and sellers set the price between them. Your order goes through a broker to the exchange, and a trade happens only when it meets a matching order from the other side.",
          },
        },
        {
          name: { te: "కంపెనీ ఫలితాలు ఎలా చదవాలి", en: "Reading company results" },
          explanation: {
            te: "అమ్మకాలు, లాభం, అప్పు, నిజంగా చేతికొచ్చిన నగదు: ఈ నాలుగూ కలిపి చదవాలి. ఒక్క త్రైమాసికం కాదు, కొన్నేళ్ల దిశ చూడాలి.",
            en: "Sales, profit, debt and the cash that actually came in: read the four together. Look at the direction over several years, not at one quarter.",
          },
        },
        {
          name: { te: "రిస్క్‌ను అదుపులో ఉంచడం", en: "Keeping risk in check" },
          explanation: {
            te: "ఎంత లాభం రావచ్చు అనేదాని కన్నా ముందు, ఎంత నష్టం తట్టుకోగలను అని అడగాలి. డబ్బంతా ఒకే షేర్‌లో పెట్టడం, అప్పు తెచ్చి పెట్టడం రిస్క్‌ను బాగా పెంచుతాయి.",
            en: "Ask how much loss you can bear before you ask how much you might gain. Putting everything into one share, or investing borrowed money, raises the risk sharply.",
          },
        },
        {
          name: { te: "ట్రేడింగ్‌లో క్రమశిక్షణ", en: "Discipline in trading" },
          explanation: {
            te: "ఎప్పుడు బయటకు రావాలో కొనే ముందే రాసుకోవడం, పోయిన డబ్బును వెంటనే తిరిగి సంపాదించాలనే తొందరను ఆపుకోవడం, ప్రతి ట్రేడ్‌కు కారణం రాయడం. ఇవన్నీ అలవాట్లు.",
            en: "Writing down your exit before you enter, resisting the urge to win a loss back at once, noting the reason for every trade. All of these are habits.",
          },
        },
      ],
      questions: [
        {
          te: "ఈ కంపెనీ డబ్బు ఎలా సంపాదిస్తుందో రెండు వాక్యాల్లో చెప్పగలనా?",
          en: "Can I say in two sentences how this company makes its money?",
        },
        {
          te: "వచ్చే కొన్నేళ్లలో ఈ డబ్బు వేరే అవసరానికి కావాలా?",
          en: "Will I need this money for something else in the next few years?",
        },
        { te: "దీని విలువ సగానికి పడిపోతే నా ఇల్లు నడుస్తుందా?", en: "If it fell to half its value, would my household still run?" },
        { te: "ఇది నా నిర్ణయమా, ఎవరో పంపిన మెసేజా?", en: "Is this my own decision, or a message someone sent me?" },
      ],
    },
    {
      id: "personal-finance",
      name: SUBJECT_NAMES["personal-finance"],
      summary: {
        te: "సంపాదించిన ప్రతి రూపాయికి ఒక పని అప్పగించడం నేర్చుకోండి.",
        en: "Learn to give every rupee you earn a job.",
      },
      topics: [
        {
          name: { te: "పొదుపు, అత్యవసర నిధి", en: "Savings and an emergency fund" },
          explanation: {
            te: "అత్యవసర నిధిని దాని రాబడితో కొలవకూడదు. అవసరమైన రోజే చేతికి రావడం దాని పని. అది నిండిన తర్వాతే దీర్ఘకాల పెట్టుబడి మొదలవుతుంది.",
            en: "Do not judge an emergency fund by its return. Its job is to be in your hand on the day you need it. Long-term investing begins once it is full.",
          },
        },
        {
          name: { te: "బంగారం, చీటీలు, FD, పోస్టాఫీస్ పథకాలు", en: "Gold, chits, FDs and post office schemes" },
          explanation: {
            te: "ప్రతిదానికీ మూడు ప్రశ్నలు: డబ్బు ఎంతకాలం కదలదు, రాబడి నిర్ణీతమా కాదా, దాన్ని నడిపేది ఎవరు. ఇంట్లో అలవాటైనవే అయినా పక్కపక్కన పెట్టి పోల్చాలి.",
            en: "Three questions for each: how long is the money locked in, is the return fixed, and who runs it? They are familiar in every home and still need to be compared side by side.",
          },
        },
        {
          name: { te: "మ్యూచువల్ ఫండ్లు, SIP", en: "Mutual funds and SIPs" },
          explanation: {
            te: "ఫండ్ ఎక్కడ పెట్టుబడి పెడుతుంది, ఏటా ఎంత ఖర్చు తీసుకుంటుంది, రిస్క్ స్థాయి ఎంత: ఇవన్నీ పథకం పత్రాల్లోనే ఉంటాయి. గత రాబడి ఒక్కటే చూసి ఎంచుకోవడం ఎందుకు సరిపోదో కూడా తెలుసుకోవాలి.",
            en: "Where a fund invests, what it charges each year and how risky it is are all in its scheme documents. It also helps to know why past returns alone are a poor way to choose.",
          },
        },
        {
          name: { te: "బీమా, ఆదాయ పన్ను", en: "Insurance and income tax" },
          explanation: {
            te: "బీమా రక్షణ కోసం, పెట్టుబడి ఎదుగుదల కోసం. రెండూ కలిపిన పథకాన్ని విడదీసి చూడటం నేర్చుకోవాలి. పన్ను ఆదా కోసమే తీసుకున్న నిర్ణయం మీ అవసరానికి సరిపోకపోవచ్చు.",
            en: "Insurance protects, investment grows. Learn to take apart a product that mixes the two. A decision made only to save tax may not suit what you need.",
          },
        },
      ],
      questions: [
        { te: "ఈ డబ్బు నాకు ఎప్పుడు కావాలి?", en: "When will I need this money?" },
        { te: "మధ్యలో తీసుకుంటే ఎంత పోతుంది?", en: "What do I lose if I take it out early?" },
        { te: "ఏటా మొత్తం ఖర్చు ఎంత?", en: "What does it cost me each year, all together?" },
        { te: "దీన్ని నాకు అమ్ముతున్న వ్యక్తికి ఎంత కమీషన్ వస్తుంది?", en: "What commission does the person selling it to me earn?" },
      ],
    },
    {
      id: "real-estate",
      name: SUBJECT_NAMES["real-estate"],
      summary: {
        te: "అవకాశాన్ని గుర్తించడం ఒక నైపుణ్యం. కొన్నదాన్ని కాపాడుకోవడం మరో నైపుణ్యం.",
        en: "Spotting an opportunity is one skill. Protecting what you bought is another.",
      },
      topics: [
        {
          name: { te: "ప్లాట్, ఫ్లాట్, వ్యవసాయ భూమి", en: "Plots, flats and farm land" },
          explanation: {
            te: "మూడింటికీ పత్రాలు, పన్నులు, అనుమతులు వేరు. వ్యవసాయ భూమిని వేరే అవసరానికి వాడాలంటే నియమాలు ఉంటాయి, అవి రాష్ట్రాన్ని బట్టి మారతాయి. ఏది కొంటున్నారో ముందు స్పష్టంగా ఉండాలి.",
            en: "Each has its own papers, taxes and permissions. Using farm land for anything else has rules of its own, and they differ by state. Be clear first about which one you are buying.",
          },
        },
        {
          name: { te: "EC, లింక్ డాక్యుమెంట్ల తనిఖీ", en: "Checking the EC and link documents" },
          explanation: {
            te: "EC రిజిస్టర్ అయినవాటినే చూపిస్తుంది. రిజిస్టర్ కాని అప్పులు, కోర్టు కేసులు, వారసుల వాదనలు అందులో కనబడకపోవచ్చు. అందుకే అసలు పత్రాలను న్యాయవాదికి చూపించాలి.",
            en: "An EC shows only what was registered. Unregistered loans, court cases and heirs' claims may not appear in it, which is why a lawyer should see the original papers.",
          },
        },
        {
          name: { te: "RERA, HMDA, DTCP అనుమతులు", en: "RERA, HMDA and DTCP approvals" },
          explanation: {
            te: "RERA ప్రాజెక్టులను నమోదు చేస్తుంది. HMDA హైదరాబాద్ మహానగర ప్రాంతంలో లేఅవుట్లకు అనుమతి ఇస్తుంది. అలాంటి సంస్థల పరిధి బయట DTCP ఇస్తుంది. ఒకటి ఉంటే మరొకటి ఉన్నట్టు కాదు.",
            en: "RERA registers projects. HMDA approves layouts in the Hyderabad metropolitan region, and DTCP does so outside the limits of such authorities. Having one does not mean having the other.",
          },
        },
        {
          name: { te: "ప్రీ-లాంచ్ ఆఫర్ల ప్రమాదాలు", en: "The risks in pre-launch offers" },
          explanation: {
            te: 'రిజిస్టర్ అయిన అమ్మకం ఒప్పందం లేకుండా ధరలో 10 శాతానికి మించి తీసుకోకూడదని RERA చట్టం చెబుతుంది. "ఇప్పుడే మొత్తం కడితే తక్కువ ధర" అనే ఆఫర్‌ను ఈ నియమంతో పోల్చి చూడండి.',
            en: 'Under the RERA Act, a promoter may not take more than 10 per cent of the price without a written, registered agreement for sale. Hold any "pay in full now for a lower price" offer up to that rule.',
          },
        },
      ],
      questions: [
        { te: "అమ్ముతున్న వ్యక్తి, EC ప్రకారం చివరి యజమాని ఒకరేనా?", en: "Is the seller the last owner shown in the EC?" },
        { te: "RERA నంబర్‌ను నేనే వెబ్‌సైట్‌లో చూశానా?", en: "Have I looked up the RERA number on the website myself?" },
        {
          te: "నేను ఇచ్చే ప్రతి రూపాయికి రసీదు, ఒప్పందం ఉన్నాయా?",
          en: "Is there a receipt and an agreement for every rupee I pay?",
        },
        { te: "EMI కట్టాక మిగిలినదానితో నెల గడుస్తుందా?", en: "Can we live through the month on what is left after the EMI?" },
      ],
    },
    {
      id: "careers",
      name: SUBJECT_NAMES.careers,
      summary: {
        te: "ఆదాయం పెరగాలంటే ముందు నైపుణ్యం పెరగాలి.",
        en: "Income grows after skills do.",
      },
      note: {
        te: "ఉద్యోగ హామీ ఇవ్వము. ఉద్యోగం పేరుతో డబ్బు తీసుకోము.",
        en: "We guarantee no job and take no money for one.",
      },
      topics: [
        {
          name: { te: "నైపుణ్య ఆధారిత శిక్షణ", en: "Skill-based training" },
          explanation: {
            te: "కోర్సు పేరు కన్నా, అది పూర్తయ్యాక మీరు చేయగలిగే పని ముఖ్యం. చేరే ముందు పాఠ్యాంశాలు, బోధించేవారు, పాత విద్యార్థులు చేసిన పని చూడండి.",
            en: "What you can do at the end matters more than the name of the course. Before joining, look at the syllabus, the teachers and the work of past students.",
          },
        },
        {
          name: { te: "AI విద్య", en: "AI education" },
          explanation: {
            te: "AI ఏం చేయగలదు, ఎక్కడ పొరబడుతుంది, మీ ఉద్యోగంలో ఏ పనులను మారుస్తుంది. కోడింగ్ రానివారు కూడా తెలుసుకోవాల్సిన విషయాలు ఇవి.",
            en: "What AI can do, where it goes wrong, and which tasks in your job it will change. People who do not write code need to know this too.",
          },
        },
        {
          name: { te: "ఇంటర్న్‌షిప్‌లు", en: "Internships" },
          explanation: {
            te: "మంచి ఇంటర్న్‌షిప్‌లో నిజమైన పని, నేర్పే వ్యక్తి, చివర్లో చూపించగలిగే ఫలితం ఉంటాయి. దానికోసం మిమ్మల్నే డబ్బు కట్టమంటే మళ్లీ ఆలోచించండి.",
            en: "A good internship has real work, someone who teaches, and a result you can show at the end. If you are the one asked to pay for it, think again.",
          },
        },
        {
          name: { te: "ప్లేస్‌మెంట్లు, జాబ్ డ్రైవ్‌లు", en: "Placements and job drives" },
          explanation: {
            te: "జాబ్ డ్రైవ్‌లో కంపెనీలు అభ్యర్థులను నేరుగా కలుస్తాయి. కంపెనీ ఏం చేస్తుందో, ఆ ఉద్యోగంలో పని ఏమిటో ముందే చదివి వెళ్లండి. ఎంపిక చేసేది కంపెనీయే.",
            en: "At a job drive, employers meet candidates directly. Read up on the company and the role before you go. The employer decides who is selected.",
          },
        },
      ],
      questions: [
        { te: "ఈ ఉద్యోగంలో మొదటి ఏడాది ఏం నేర్చుకుంటాను?", en: "What will I learn in the first year of this job?" },
        { te: "నెలకు చేతికి ఎంత వస్తుంది?", en: "How much will actually reach me each month?" },
        { te: "బాండ్, నోటీస్ పీరియడ్ షరతులు చదివానా?", en: "Have I read the terms on bonds and notice periods?" },
        { te: "ఈ ఉద్యోగం కోసం ఎవరైనా నన్ను డబ్బు అడిగారా?", en: "Has anyone asked me for money to get this job?" },
      ],
    },
  ],
};
