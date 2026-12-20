/**
 * Rules-based AI support agent brain for Delta Software LTD (ISP).
 * Deterministic intent classification + response generation, fully unit-testable.
 * Voice calls reuse the same brain so phone and chat answers never diverge.
 */

export type AgentChannel = "chat" | "voice";

export interface AgentReply {
  intent: string;
  reply: string;
  escalate: boolean;
  suggestions: string[];
}

interface IntentRule {
  intent: string;
  patterns: RegExp[];
  reply: string;
  escalate?: boolean;
  suggestions: string[];
}

const RULES: IntentRule[] = [
  {
    intent: "package_info",
    patterns: [/প্যাকেজ/i, /package/i, /দাম/i, /price/i, /tariff/i, /Mbps/i],
    reply:
      "আমাদের হোম প্যাকেজ: ১০ Mbps — ৫০০৳/মাস, ২০ Mbps — ৮০০৳/মাস, ৩০ Mbps — ১২০০৳/মাস। " +
      "কর্পোরেট বা ডেডিকেটেড ব্যান্ডউইথের কোটেশন লাগলে বলুন — আমি ব্রাঞ্চ ম্যানেজার মাহমুদুল হাসানের সাথে যোগাযোগ করিয়ে দিব।",
    suggestions: ["কর্পোরেট প্যাকেজ জানতে চাই", "নতুন সংযোগ নিতে চাই"],
  },
  {
    intent: "new_connection",
    patterns: [/নতুন.*(?:সংযোগ|কানেকশন)/i, /new connection/i, /সংযোগ নিতে/i, /ইনস্টল/i],
    reply:
      "নতুন সংযোগের জন্য লাগবে: ১) জাতীয় পরিচয়পত্রের কপি, ২) সম্পূর্ণ ঠিকানা ও মোবাইল নম্বর। " +
      "আমাদের টিম ২৪–৭২ ঘণ্টার মধ্যে ইনস্টলেশন সম্পন্ন করে। চাইলে আপনার নাম ও ঠিকানা দিন, আমি রিকোয়েস্ট রেজিস্টার করে দিব।",
    suggestions: ["প্যাকেজ কী কী আছে?", "কভারেজ এলাকা কোনটি?"],
  },
  {
    intent: "no_internet",
    patterns: [/ইন্টারনেট.*(?:নেই|চলছে না)/i, /(?:নেট|net).*(?:নেই|চলছে না)/i, /no internet/i, /not working/i, /ডিস্কানেক্ট/i, /down/i],
    reply:
      "সমস্যাটা বুঝতে পারছি। দ্রুত সমাধানের চেষ্টা করুন: ১) রাউটারের পাওয়ার অফ করে ৩০ সেকেন্ড পর অন করুন, " +
      "২) LAN/ফাইবার ক্যাবল ঠিকমতো লাগানো আছে কিনা দেখুন, ৩) ONU-র LOS/সিগন্যাল লাইট লাল কিনা চেক করুন। " +
      "সমাধান না হলে বলুন — আমি সাপোর্ট টিকিট ওপেন করে দিব, নেটওয়ার্ক টিম ৩০ মিনিটের মধ্যে যোগাযোগ করবে।",
    suggestions: ["হ্যাঁ, টিকিট ওপেন করুন", "কলব্যাক চাই"],
  },
  {
    intent: "billing",
    patterns: [/বিল/i, /bill/i, /পেমেন্ট/i, /payment/i, /বকেয়া/i, /রিচার্জ/i, /bkash/i, /বিকাশ/i],
    reply:
      "বিল পেমেন্ট করার উপায়: ১) বিকাশ/নগদ — মার্চেন্ট নম্বরে পেমেন্ট, ২) অফিসে সরাসরি ক্যাশ, ৩) ব্যাংক ট্রান্সফার। " +
      "পেমেন্টের পর ১৫ মিনিটের মধ্যে সংযোগ রিনিউ হয়। বকেয়া বা রিসিপ্ট সংক্রান্ত প্রশ্ন থাকলে আপনার কাস্টমার আইডি দিন, আমি স্ট্যাটাস বলে দিব।",
    suggestions: ["বকেয়া চেক করুন", "প্যাকেজ কী কী আছে?"],
  },
  {
    intent: "speed_issue",
    patterns: [/স্পিড/i, /speed/i, /স্লো/i, /slow/i, /ল্যাগ/i, /ping/i, /বফি/i],
    reply:
      "স্পিড কম লাগছে? প্রথমে: ১) speedtest.net-এ টেস্ট করে রেজাল্ট বলুন, ২) WiFi-এর বদলে LAN ক্যাবল দিয়ে টেস্ট করুন, " +
      "৩) রাউটার রিস্টার্ট করুন। সমস্যা থাকলে আমি নেটওয়ার্ক টিমকে টিকিট দিয়ে দিব — তারা আপনার লাইনের সিগন্যাল ও ব্যান্ডউইথ অ্যালোকেশন চেক করবে।",
    suggestions: ["টিকিট ওপেন করুন", "ইন্টারনেট নেই বলা যায়"],
  },
  {
    intent: "coverage",
    patterns: [/কভারেজ/i, /coverage/i, /এলাকা/i, /area/i, /ওই এলাকায়/i],
    reply:
      "আমরা ট্রান্সমিশন-ভিত্তিক ফাইবার নেটওয়ার্কে সেবা দিই। আপনার এলাকার নাম বলুন — কভারেজ আছে কিনা আমি এখনই বলে দিতে পারব, " +
      "না থাকলে রিকোয়েস্ট নোট করে পরিকল্পনা টিমকে পাঠিয়ে দিব।",
    suggestions: ["নতুন সংযোগ নিতে চাই", "প্যাকেজ কী কী আছে?"],
  },
  {
    intent: "complaint",
    patterns: [/অভিযোগ/i, /complaint/i, /খারাপ/i, /সমস্যা.*বারবার/i, /ম্যানেজার/i, /manager/i],
    escalate: true,
    reply:
      "আপনার অভিযোগটি গুরুত্ব সহকারে নিচ্ছি। এটি আমি এস্কালেট করে ব্রাঞ্চ ম্যানেজার মাহমুদুল হাসানের কাছে পাঠাচ্ছি — " +
      "তিনি কর্মদিবসের প্রথম ঘণ্টার মধ্যে আপনার সাথে যোগাযোগ করবেন। সরাসরি কথা বলতে চাইলে 01719394430 নম্বরে কল করতে পারেন।",
    suggestions: ["কলব্যাক চাই", "টিকিট ওপেন করুন"],
  },
  {
    intent: "ticket",
    patterns: [/টিকিট/i, /ticket/i, /কলব্যাক/i, /callback/i, /কল.*দাও/i, /যোগাযোগ/i],
    escalate: true,
    reply:
      "টিকিট রেজিস্টার করছি। আপনার নাম, মোবাইল নম্বর ও সমস্যার বিবরণ দিন — আমাদের সাপোর্ট টিম নির্ধারিত সময়ে কল দিবে। " +
      "জরুরি প্রয়োজনে 01719394430 নম্বরে ২৪/৭ কল করতে পারেন।",
    suggestions: ["ইন্টারনেট নেই", "স্পিড সমস্যা"],
  },
];

const GREETING: AgentReply = {
  intent: "greeting",
  reply:
    "আসসালামু আলাইকুম! আমি Delta Software LTD-এর AI সাপোর্ট এজেন্ট। " +
    "ইন্টারনেট সংযোগ, প্যাকেজ, বিলিং বা যেকোনো সমস্যায় আমাকে বলুন — আমি ২৪/৭ সাহায্য করতে পারি।",
  escalate: false,
  suggestions: ["নতুন সংযোগ নিতে চাই", "প্যাকেজ কী কী আছে?", "ইন্টারনেট চলছে না"],
};

const FALLBACK: AgentReply = {
  intent: "fallback",
  reply:
    "দুঃখিত, বিষয়টি পুরোপুরি বুঝতে পারিনি। আপনি কি একটু ভিন্নভাবে বলতে পারেন? " +
    "অথবা সরাসরি কথা বলতে 01719394430 নম্বরে কল করুন — আমাদের হিউম্যান টিম সবসময় প্রস্তুত।",
  escalate: false,
  suggestions: ["প্যাকেজ কী কী আছে?", "ইন্টারনেট চলছে না", "বিল পেমেন্ট করব"],
};

export function agentReply(message: string): AgentReply {
  const text = message.trim();
  if (!text) return GREETING;
  if (/^(হাই|হ্যালো|hi|hello|সালাম|আসসালাম)/i.test(text) && text.length < 30) return GREETING;
  for (const rule of RULES) {
    if (rule.patterns.some((p) => p.test(text))) {
      return {
        intent: rule.intent,
        reply: rule.reply,
        escalate: rule.escalate === true,
        suggestions: rule.suggestions,
      };
    }
  }
  return FALLBACK;
}

/** Voice-friendly: same brain, but compressed for TTS over IP call. */
export function voiceReply(message: string): AgentReply {
  const r = agentReply(message);
  const short = r.reply.split("।").slice(0, 3).join("।") + "।";
  return { ...r, reply: short };
}
