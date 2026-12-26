import type { MoneyLostContent, TitledListContent } from "@/types/content";

/** The reasons behind the eight signs in scamCheck.ts, two or more signs at a time. */
export const SCAM_REASONS: TitledListContent = {
  title: { te: "ఈ సంకేతాలు ఎందుకు ప్రమాదకరం?", en: "Why do these signs matter?" },
  intro: { te: "పై జాబితాలోని ఎనిమిది సంకేతాల వెనుక ఉన్న కారణాలు ఇవి.", en: "The reasons behind the eight signs in the list above." },
  items: [
    {
      title: { te: "తెలియనివారి గ్రూప్, విదేశీ నంబర్", en: "A stranger's group, an overseas number" },
      text: {
        te: "మిమ్మల్ని చేర్చింది ఎవరో మీకు తెలియదు. సమస్య వస్తే వారిని వెతికి పట్టుకోవడం కష్టం.",
        en: "You do not know who added you. If something goes wrong, they are hard to trace.",
      },
    },
    {
      title: { te: "గ్యారంటీ లాభం", en: "Guaranteed profit" },
      text: {
        te: "మార్కెట్‌లో రిస్క్ ఎప్పుడూ ఉంటుంది. అది లేదని చెప్పేవారు నిజం దాస్తున్నట్టే.",
        en: "Markets always carry risk. Anyone who says otherwise is hiding the truth.",
      },
    },
    {
      title: { te: "కొత్త యాప్, వ్యక్తిగత ఖాతా", en: "A new app, a personal account" },
      text: {
        te: "వారు పంపిన యాప్‌లో కనిపించే లాభం నిజం కాకపోవచ్చు. వ్యక్తిగత ఖాతాకు పంపిన డబ్బు పెట్టుబడి కిందికి రాదు, ఆ వ్యక్తి చేతికి వెళుతుంది.",
        en: "The profit shown in an app they sent may not be real. Money sent to a personal account is not invested anywhere; it goes to that person.",
      },
    },
    {
      title: { te: "తొందర, ముందే డబ్బు", en: "Hurry, and money up front" },
      text: {
        te: "సరిచూసుకునే సమయం ఇవ్వకూడదనే తొందరపెడతారు. RERA నంబర్ చూడకుండా ప్లాట్‌కు డబ్బు కట్టకండి. ఉద్యోగం కోసం ఎవరికీ డబ్బు ఇవ్వకండి.",
        en: "They rush you so that you have no time to check. Do not pay for a plot before you have seen its RERA number, and do not pay anyone for a job.",
      },
    },
  ],
};

/** What to do, in order, after sending money to a fraudster. */
export const MONEY_LOST: MoneyLostContent = {
  title: { te: "డబ్బు ఇప్పటికే పంపారా? ఈ వరుసలో చేయండి.", en: "Already sent money? Do this, in this order." },
  intro: {
    te: "సిగ్గుపడాల్సిన విషయం కాదు, ఆలస్యం చేయాల్సిన విషయమూ కాదు. మొదటి గంటలు చాలా ముఖ్యం.",
    en: "It is nothing to be ashamed of, and nothing to put off. The first hours matter most.",
  },
  call: { te: "1930కి కాల్ చేయండి", en: "Call 1930" },
  portal: { te: "cybercrime.gov.in తెరవండి", en: "Open cybercrime.gov.in" },
  items: [
    {
      title: { te: "వెంటనే 1930కి కాల్ చేయండి.", en: "Call 1930 at once." },
      text: {
        te: "ఇది జాతీయ సైబర్ క్రైమ్ హెల్ప్‌లైన్. ఎంత త్వరగా చెబితే, డబ్బు ముందుకు వెళ్లకుండా ఆపే అవకాశం అంత ఎక్కువ.",
        en: "This is the national cyber crime helpline. The sooner you call, the better the chance of stopping the money before it moves on.",
      },
    },
    {
      title: { te: "మీ బ్యాంక్‌కు చెప్పండి.", en: "Tell your bank." },
      text: {
        te: "లావాదేవీ నంబర్, తేదీ, మొత్తం ఇచ్చి ఫిర్యాదు నమోదు చేయించండి.",
        en: "Give the transaction number, the date and the amount, and have a complaint recorded.",
      },
    },
    {
      title: { te: "cybercrime.gov.in లో పూర్తి వివరాలు ఇవ్వండి.", en: "Give the full details at cybercrime.gov.in." },
      text: {
        te: "1930 నుంచి వచ్చిన ఫిర్యాదు నంబర్‌ను దగ్గర ఉంచుకోండి.",
        en: "Keep the acknowledgement number you received from 1930 with you.",
      },
    },
    {
      title: { te: "ఆధారాలు ఏవీ తొలగించకండి.", en: "Delete nothing." },
      text: {
        te: "చాట్లు, ఫోన్ నంబర్లు, స్క్రీన్‌షాట్లు, యాప్ పేరు, UPI ID అన్నీ అలాగే ఉంచండి.",
        en: "Keep the chats, phone numbers, screenshots, the app's name and the UPI IDs as they are.",
      },
    },
    {
      title: { te: "డబ్బు వెనక్కి తెప్పిస్తామనేవారికి మళ్లీ కట్టకండి.", en: "Pay no one who offers to recover it." },
      text: {
        te: "పోయిన డబ్బు కోసం ముందుగా రుసుము అడిగితే, అది రెండో మోసం కావచ్చు.",
        en: "A fee asked in advance to get your money back may well be a second fraud.",
      },
    },
  ],
};
