# Delta Software LTD — ISP Website + AI Support Agent

Next.js (App Router) + React 19 + TypeScript (strict) + Tailwind-free CSS ভিত্তিক বিজনেস ওয়েবসাইট,
সাথে বাংলা/ইংরেজি বুঝতে পারা AI কাস্টমার সাপোর্ট এজেন্ট — চ্যাট **এবং ভয়েস (IP call-style)** দুই মোডেই।

## চালানোর কমান্ড
```bash
npm install
npm run dev      # http://localhost:3000
npm run build && npm start
npm test         # Vitest (11 unit tests)
```

## ফিচার
- **AI সাপোর্ট এজেন্ট** (`src/lib/agentBrain.ts`): প্যাকেজ, নতুন সংযোগ, ইন্টারনেট ডাউন, স্পিড, বিলিং, কভারেজ, অভিযোগ — intent-based উত্তর + auto ticket escalation।
- **ভয়েস মোড**: Web Speech API (bn-BD) দিয়ে মাইক ইনপুট + TTS উত্তর — ফোন/আইপি কল-স্টাইল সাপোর্ট।
- **API**: `POST /api/agent` (chat/voice), `POST /api/tickets` / `GET /api/tickets`।
- কোম্পানি প্রোফাইল: `src/lib/company.ts` (নাম, হটলাইন 01719394430, ব্রাঞ্চ ম্যানেজার মাহমুদুল হাসান)।
- কভারেজ এলাকা: `src/lib/coverage.ts` — নিজের এলাকা তালিকা আপডেট করুন।

## ভবিষ্যৎ সংযোগ
- LLM (OpenAI/Gemini) যুক্ত করতে `agentReply()` এর আগে intent-free fallback এ API কল যোগ করুন।
- সত্যিকারের VoIP কল (Twilio/SIP) এর জন্য `POST /api/agent` এ `channel: "voice"` ব্যবহার করুন।
