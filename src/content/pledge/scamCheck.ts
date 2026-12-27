import type { ScamCheckContent } from "@/types/content";

/** The one-minute scam check. {link} marks where the sebi.gov.in link goes. */
export const SCAM_CHECK: ScamCheckContent = {
  title: {
    te: "ఇది మోసమా? ఒక్క నిమిషంలో సరిచూసుకోండి.",
    en: "Is it a scam? Check in one minute.",
  },
  intro: {
    te: "మీకు వచ్చిన ఆఫర్‌కు వర్తించే వాటిని టిక్ చేయండి. పెట్టుబడి, ఆస్తి, ఉద్యోగం: మూడింటికీ పనిచేస్తుంది.",
    en: "Tick whatever applies to the offer you received. It works for investments, property and jobs.",
  },
  signs: [
    {
      te: "తెలియని వ్యక్తి నన్ను వాట్సాప్ లేదా టెలిగ్రామ్ గ్రూప్‌లో చేర్చారు",
      en: "A stranger added me to a WhatsApp or Telegram group",
    },
    {
      te: "గ్యారంటీ లాభం, లేదా కొద్ది రోజుల్లో రెట్టింపు అని చెప్పారు",
      en: "They promised guaranteed profit, or to double my money quickly",
    },
    {
      te: "విదేశీ నంబర్ నుంచి సందేశాలు, కాల్స్ వస్తున్నాయి",
      en: "The messages or calls come from an overseas number",
    },
    {
      te: "లింక్ పంపి కొత్త ట్రేడింగ్ యాప్ డౌన్‌లోడ్ చేయమన్నారు",
      en: "They sent a link and asked me to install a new trading app",
    },
    {
      te: "వ్యక్తిగత బ్యాంక్ ఖాతాకు లేదా UPIకి డబ్బు పంపమన్నారు",
      en: "They want money sent to a personal bank account or UPI ID",
    },
    {
      te: '"ఈ రోజే ఆఖరు", "సీట్లు అయిపోతున్నాయి" అని తొందరపెడుతున్నారు',
      en: 'They are rushing me: "last day today", "seats are running out"',
    },
    {
      te: "RERA నంబర్ లేని ప్లాట్ లేదా ఫ్లాట్‌ను ప్రీ-లాంచ్ ధరకు ఇస్తామన్నారు",
      en: "They offer a plot or flat at a pre-launch price with no RERA number",
    },
    {
      te: "ఉద్యోగం ఇప్పిస్తామని ముందుగా డబ్బు అడిగారు",
      en: "They asked for money upfront in return for a job",
    },
  ],
  checks: [
    {
      te: "సలహాదారు, బ్రోకర్ రిజిస్ట్రేషన్: {link}",
      en: "Adviser or broker registration: {link}",
    },
    {
      te: "ప్రాజెక్ట్ రిజిస్ట్రేషన్: మీ రాష్ట్ర RERA వెబ్‌సైట్",
      en: "Project registration: your state's RERA website",
    },
    {
      te: "డబ్బు పోయిందా? వెంటనే 1930కి కాల్ చేయండి (సైబర్ క్రైమ్ హెల్ప్‌లైన్)",
      en: "Lost money? Call 1930 at once (cyber crime helpline)",
    },
  ],
  share: {
    te: "ఈ జాబితాను వాట్సాప్‌లో పంచుకోండి",
    en: "Share this checklist on WhatsApp",
  },
  signCount: {
    one: {
      te: "ప్రమాద సంకేతం",
      en: "warning sign",
    },
    other: {
      te: "ప్రమాద సంకేతాలు",
      en: "warning signs",
    },
  },
  verdict: {
    clear: {
      te: "ఏ సంకేతమూ లేకపోయినా, డబ్బు పంపే ముందు రిజిస్ట్రేషన్ సరిచూసుకోండి.",
      en: "Even with no warning signs, check the registration before you send money.",
    },
    warning: {
      te: "ఒక్క సంకేతం ఉన్నా ఆగండి. ఇప్పుడు డబ్బు పంపకండి, వివరాలు ఇవ్వకండి.",
      en: "One sign is enough to stop. Send no money and share no details now.",
    },
  },
  shareText: {
    te: "ఆఫర్ మోసమో కాదో ఒక్క నిమిషంలో సరిచూసుకోండి. తెలియని గ్రూప్ ఆహ్వానం, గ్యారంటీ లాభాలు, విదేశీ నంబర్, కొత్త ట్రేడింగ్ యాప్, వ్యక్తిగత ఖాతాకు డబ్బు, తొందరపెట్టడం, RERA లేని ప్రీ-లాంచ్, ఉద్యోగానికి ముందే డబ్బు. ఒక్కటి ఉన్నా ఆగండి. ది వెల్త్ క్రియేటర్స్: thewealthcreaters.org",
    en: "Check any offer in one minute. Stranger's group invite, guaranteed profit, overseas number, new trading app, money to a personal account, pressure to hurry, pre-launch with no RERA number, money upfront for a job. One sign is enough to stop. The Wealth Creaters: thewealthcreaters.org",
  },
};
