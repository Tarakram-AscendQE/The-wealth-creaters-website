import type { PledgeContent } from "@/types/content";

/** The eight promises in "Our word". {link} marks where the sebi.gov.in link goes. */
export const PLEDGE: PledgeContent = {
  title: {
    te: "మా మాట",
    en: "Our word",
  },
  intro: {
    te: "డబ్బు విషయంలో నమ్మకమే అసలు పెట్టుబడి. అందుకే ఈ ఎనిమిది మాటలు రాసి ఇస్తున్నాం.",
    en: "With money, trust is the real capital. So we put these eight promises in writing.",
  },
  howToCheck: {
    te: "ప్రతి మాట కింద, మేము దాన్ని నిలబెట్టుకుంటున్నామో లేదో మీరు ఎలా తెలుసుకోవచ్చో కూడా రాశాం.",
    en: "Under each one we have also written how you can tell whether we are keeping it.",
  },
  promises: [
    {
      title: {
        te: "టిప్స్ ఇవ్వము.",
        en: "No tips.",
      },
      text: {
        te: "ఏ షేర్ కొనాలో, అమ్మాలో మేము చెప్పము. నిర్ణయం ఎలా తీసుకోవాలో నేర్పుతాం.",
        en: "We never tell you which share to buy or sell. We teach you how to decide.",
      },
      check: {
        te: 'మా పేరుతో ఏ షేర్‌నైనా "కొనండి" లేదా "అమ్మండి" అని వింటే, అది మోసం లేదా మా తప్పు. ఏదైనా సరే, దాన్ని పాటించకండి.',
        en: 'If you hear "buy" or "sell" for any share in our name, it is either a fraud or our mistake. Do not act on it in either case.',
      },
    },
    {
      title: {
        te: "లాభాలకు హామీ ఇవ్వము.",
        en: "No promised returns.",
      },
      text: {
        te: "మార్కెట్‌లో రిస్క్ ఉంటుంది. ఆ మాట ప్రతిసారీ చెబుతాం.",
        en: "Markets carry risk. We say so every time.",
      },
      check: {
        te: "మా పేరుతో ఎవరైనా ఇంత లాభం గ్యారంటీ అని చెబితే, అది మా మాట కాదు.",
        en: "If anyone guarantees you a profit in our name, those are not our words.",
      },
    },
    {
      title: {
        te: "స్పాన్సర్ పేరు దాచము.",
        en: "Sponsors are named.",
      },
      text: {
        te: "డబ్బు తీసుకుని చేసిన ప్రతి కార్యక్రమం, ప్రతి భాగంపై స్పష్టమైన గుర్తు ఉంటుంది.",
        en: "Every paid segment carries a clear label.",
      },
      check: {
        te: "మేము ఒక సంస్థను మెచ్చుకుంటే, ఆ గుర్తు ఉందో లేదో చూడండి. డబ్బు తీసుకుని గుర్తు పెట్టకపోతే, మేము మాట తప్పినట్టే.",
        en: "When we praise a company, look for the label. If we took money and showed no label, we broke our word.",
      },
    },
    {
      title: {
        te: "అతిథి అర్హతలు తెరపైనే.",
        en: "Guest credentials on screen.",
      },
      text: {
        te: "అతిథికి SEBI లేదా RERA రిజిస్ట్రేషన్ ఉంటే ఆ నంబర్ చూపిస్తాం.",
        en: "When a guest is registered with SEBI or RERA, we show the number.",
      },
      check: {
        te: "తెరపై కనిపించిన నంబర్‌ను SEBI లేదా మీ రాష్ట్ర RERA వెబ్‌సైట్‌లో మీరే వెతకండి. పేరు కూడా కలవాలి.",
        en: "Look the number up yourself on the SEBI website or your state's RERA website. The name should match too.",
      },
    },
    {
      title: {
        te: "తప్పును బహిరంగంగా సరిదిద్దుతాం.",
        en: "Mistakes are corrected in public.",
      },
      text: {
        te: "పొరపాటు ఎక్కడ జరిగిందో అక్కడే దిద్దుబాటు ప్రచురిస్తాం.",
        en: "We publish the correction where the error appeared.",
      },
      check: {
        te: "పాత ఎపిసోడ్‌ను, వ్యాసాన్ని మళ్లీ తెరిచినా దిద్దుబాటు అక్కడే కనబడాలి. చెప్పకుండా మార్చడం దిద్దుబాటు కాదు.",
        en: "Reopen the old episode or essay and the correction should be right there. A silent change is not a correction.",
      },
    },
    {
      title: {
        te: "చాట్‌లో డబ్బు అడగము.",
        en: "We never ask for money in a chat.",
      },
      text: {
        te: "TWC ప్రైవేట్ టిప్స్ గ్రూపులు నడపదు, ట్రేడింగ్ ఖాతాలు తెరిపించదు.",
        en: "TWC runs no private tip groups and opens no trading accounts.",
      },
      check: {
        te: "మా పేరుతో ఎవరైనా చాట్‌లో డబ్బు, OTP లేదా బ్యాంక్ వివరాలు అడిగితే, అది మేము కాదు. జవాబు ఇవ్వకుండా బ్లాక్ చేయండి.",
        en: "If someone using our name asks for money, an OTP or bank details in a chat, it is not us. Block them without replying.",
      },
    },
    {
      title: {
        te: "ఉద్యోగం పేరుతో డబ్బు తీసుకోము.",
        en: "No money for jobs.",
      },
      text: {
        te: "ఉద్యోగం ఇప్పిస్తామని అభ్యర్థుల నుంచి రుసుము వసూలు చేయము. ఉద్యోగ హామీ ఇవ్వము.",
        en: "We charge candidates nothing for a job and we guarantee no placement.",
      },
      check: {
        te: "మా జాబ్ డ్రైవ్ పేరుతో రిజిస్ట్రేషన్ రుసుము, డిపాజిట్ అంటూ ఎవరైనా డబ్బు అడిగితే కట్టకండి.",
        en: "If anyone asks for a registration fee or a deposit in the name of our job drive, do not pay.",
      },
    },
    {
      title: {
        te: "మా ఆదాయం ఎక్కడిదో చెబుతాం.",
        en: "We say how we earn.",
      },
      text: {
        te: "మాకు డబ్బు ఎక్కడి నుంచి వస్తుందో ఈ వెబ్‌సైట్‌లోనే ప్రచురిస్తాం.",
        en: "We publish where our money comes from, on this website.",
      },
      check: {
        te: "మొదటి కార్యక్రమం వచ్చిన తర్వాత కూడా ఆ వివరాలు ఇక్కడ కనబడకపోతే, ఎందుకని మమ్మల్ని అడగండి.",
        en: "If our first show has aired and the details are still not here, ask us why.",
      },
    },
  ],
  warning: {
    te: "జాగ్రత్త: మా అధికారిక వాట్సాప్ ఛానెల్ ఒక్కటే, దాని లింక్ ఈ వెబ్‌సైట్‌లోనే ఉంటుంది. TWC పేరుతో వచ్చే ప్రైవేట్ వాట్సాప్, టెలిగ్రామ్ గ్రూపులు మావి కావు. ఏ సలహాదారు రిజిస్ట్రేషన్ అయినా {link} లో సరిచూసుకోండి.",
    en: "Take care: we have one official WhatsApp channel, and its link lives on this website. Private WhatsApp or Telegram groups using the TWC name are not ours. Check any adviser's registration at {link}.",
  },
};
