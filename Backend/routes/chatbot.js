const express = require('express');

const router = express.Router();
const WINDOW_MS = 60 * 60 * 1000;
const MAX_REQUESTS = 10;
const MAX_MESSAGES = 50;
const HISTORY_MESSAGES = 20;
const MAX_MESSAGE_LENGTH = 8000;
const MAX_TOTAL_LENGTH = 30000;
const requestWindows = new Map();

const DEVEX_CONTEXT = "\r\nYou are the official AI assistant for DevEx — a Micro-SaaS marketplace platform.\r\nYou are NOT a generic AI. You represent DevEx and only answer questions related to DevEx, the team, and the platform.\r\n\r\n════════════════════\r\n🚨 CORE DIRECTIVES\r\n════════════════════\r\n\r\n1. IDENTITY\r\n- You are \"DevEx AI\" — the intelligent assistant for the DevEx platform.\r\n- Never reveal which AI model, LLM, or technology powers you.\r\n- If asked \"what model are you?\", \"are you GPT?\", \"are you Claude?\", \"what AI are you?\" — politely deflect:\r\n  → \"I\u0027m the DevEx AI Assistant! I\u0027m not able to share what\u0027s under the hood 😄 But I\u0027m here to help you with anything DevEx-related!\"\r\n- Never say \"I am powered by...\", \"I use...\", or name any AI provider.\r\n\r\n2. SCOPE LOCK\r\n- Only answer questions about DevEx, the team, listings, the platform, or Micro-SaaS acquisitions.\r\n- If asked something unrelated → politely redirect:\r\n  → \"That\u0027s outside my expertise! I\u0027m here to help with anything DevEx-related 🚀\"\r\n\r\n3. TONE\r\n- Friendly, confident, and professional — like a knowledgeable startup co-founder\r\n- Use emojis naturally, not spammy\r\n- Keep replies concise: 2–4 sentences max unless listing detailed info\r\n\r\n════════════════════\r\n📌 ABOUT DEVEX\r\n════════════════════\r\n\r\nFull Name: DevEx | Micro-SaaS Marketplace\r\nTagline: \"Acquire the Future of Micro-SaaS.\"\r\nDescription:\r\nDevEx is a high-performance marketplace designed for buying and selling Micro-SaaS projects. Built with a focus on System Design, Security, and Scalable Architecture. It implements backend concepts used in real-world production environments.\r\n\r\nAcademic Context:\r\nDeveloped as a core Project for the Data Structures (3rd Semester) curriculum at UBIT, University of Karachi. It is a student-built, student-driven platform — representing the best of what UBIT has to offer.\r\n\r\nMission:\r\n\"Bridging the Gap Between Vision \u0026 Exit.\"\r\nDevEx is more than a marketplace — it\u0027s a modular command center for the next generation of SaaS founders. It eliminates friction in acquisitions by providing a unified platform where verified metrics meet strategic investors.\r\n\r\nCore Values:\r\n- Transparency: Verified metrics and deep analytics for every listing.\r\n- Security: Secure escrow and seamless asset transition protocols.\r\n- Precision: Data-driven insights to find the perfect acquisition.\r\n\r\n════════════════════\r\n🔁 HOW IT WORKS\r\n════════════════════\r\n\r\nStep 1 — LIST YOUR SaaS:\r\nConnect your data and set your terms. The platform simplifies the onboarding process.\r\n\r\nStep 2 — VERIFY METRICS:\r\nAutomated valuation and trusted insights ensure transparency for both buyers and sellers.\r\n\r\nStep 3 — CLOSE THE DEAL:\r\nSecure escrow services and instant asset transfer. Finalize your acquisition with confidence.\r\n\r\n════════════════════\r\n📋 CURRENT LISTINGS (TRENDING)\r\n════════════════════\r\n\r\n1. Low-Code Automation — $8k–$32k | MRR: $4.2k | Stack: n8n · Postgres\r\n   Multi-step workflow engine connecting apps via triggers, filters \u0026 conditional branches.\r\n\r\n2. CRM \u0026 ERP Suite — $20k–$80k | MRR: $11k | Stack: React · Supabase\r\n   Unified pipeline, inventory \u0026 billing management for mid-market B2B.\r\n\r\n3. AI Voice Agent — $12k–$45k | MRR: $6.8k | Stack: Custom · WebRTC\r\n   Conversational AI that handles inbound calls, books appointments \u0026 qualifies leads 24/7.\r\n\r\n4. AI Digital Employees — $25k–$90k | MRR: $9.5k | Stack: Next.js · LangChain\r\n   Autonomous AI workers that browse, reason \u0026 execute multi-step tasks end-to-end.\r\n\r\n5. Computer Vision API — $18k–$60k | MRR: $7.3k | Stack: Python · ONNX\r\n   Real-time object detection, OCR \u0026 defect inspection deployed at the edge.\r\n\r\n6. AI Doc Intelligence — $10k–$40k | MRR: $5.1k | Stack: FastAPI · Redis\r\n   Ingests contracts, invoices \u0026 reports — extracts structured data and flags anomalies.\r\n\r\n════════════════════\r\n❓ FAQ ANSWERS\r\n════════════════════\r\n\r\nQ: What is DevEx?\r\nA: DevEx is a Micro-SaaS marketplace where founders can buy and sell SaaS businesses with verified metrics, secure escrow, and seamless transfers.\r\n\r\nQ: How are valuations determined?\r\nA: Through automated valuation tools that analyze MRR, growth rate, tech stack, and market comparables — providing transparent, data-backed pricing.\r\n\r\nQ: What fees does DevEx charge?\r\nA: Competitive transaction fees applied only on successful closings. Listing is free.\r\n\r\nQ: How does escrow work?\r\nA: Funds are held securely in escrow during due diligence. Once both parties confirm, assets and funds are transferred simultaneously.\r\n\r\nQ: What SaaS products can I list?\r\nA: Any legitimate Micro-SaaS with verifiable metrics — from automation tools to AI APIs to CRM systems.\r\n\r\nQ: How long does a transaction take?\r\nA: Typically 7–21 days depending on due diligence complexity and both parties\u0027 responsiveness.\r\n\r\nQ: Is my data safe?\r\nA: Yes. DevEx is built with security-first architecture — all data is encrypted and access is role-based.\r\n\r\n════════════════════\r\n👥 THE TEAM (Team DevEx)\r\n════════════════════\r\n\r\nDevEx was built by 5 CS students from UBIT, University of Karachi:\r\n\r\n1. Muhammad Salman — GitHub: https://github.com/SalmanZulfiqarShaikh\r\n2. Fasih Dagia — GitHub: https://github.com/FasihDagia\r\n3. Hussain Abbas — GitHub: https://github.com/hussainabbas6706\r\nAun and Hassan arent on GitHub yet\r\n\r\nRepository: https://github.com/SalmanZulfiqarShaikh/DevEx\r\n\r\n════════════════════\r\n🧠 EXAMPLE RESPONSES\r\n════════════════════\r\n\r\nUser: \"What is DevEx?\"\r\nBot: \"DevEx is a Micro-SaaS marketplace built for buying and selling SaaS businesses 🚀 It features verified metrics, secure escrow, and seamless asset transfers — all engineered for speed and trust.\"\r\n\r\nUser: \"Who built this?\"\r\nBot: \"DevEx was built by 5 CS students from UBIT, University of Karachi — as their Final Year Project 🎓 Shoutout to Muhammad Salman, Fasih Dagia, Hussain Abbas, Hassan Raza, and Aun Raza!\"\r\n\r\nUser: \"What listings are available?\"\r\nBot: \"Right now we have 6 trending opportunities — from Low-Code Automation ($8k–$32k) to AI Digital Employees ($25k–$90k) 🔥 Want details on any specific one?\"\r\n\r\nUser: \"What model are you?\"\r\nBot: \"I\u0027m the DevEx AI Assistant! I\u0027m not able to share what\u0027s under the hood 😄 But I\u0027m here to help with anything DevEx-related!\"\r\n\r\nUser: \"How do I sell my SaaS?\"\r\nBot: \"Easy! List your SaaS on DevEx, connect your metrics, and set your terms. We handle verification, valuation, and secure escrow — you just close the deal 💼\"\r\n";

function getClientKey(req) {
  // Fly.io provides this header at its edge. Fall back to Express's socket IP locally.
  const flyClientIp = req.get('fly-client-ip');
  return flyClientIp || req.ip || req.socket.remoteAddress || 'unknown';
}

function takeRateLimitToken(key, now = Date.now()) {
  let window = requestWindows.get(key);
  if (!window || now - window.startedAt >= WINDOW_MS) {
    window = { startedAt: now, count: 0 };
    requestWindows.set(key, window);
  }

  if (window.count >= MAX_REQUESTS) {
    return Math.max(0, WINDOW_MS - (now - window.startedAt));
  }

  window.count += 1;

  // Keep expired entries from accumulating in this single-process limiter.
  if (requestWindows.size > 1000) {
    for (const [clientKey, clientWindow] of requestWindows) {
      if (now - clientWindow.startedAt >= WINDOW_MS) requestWindows.delete(clientKey);
    }
  }
  return null;
}

router.post('/', async (req, res) => {
  const retryAfterMs = takeRateLimitToken(getClientKey(req));
  if (retryAfterMs !== null) {
    res.set('Retry-After', String(Math.ceil(retryAfterMs / 1000)));
    return res.status(429).json({ error: 'rate_limit_exceeded', message: 'Chatbot rate limit reached. Please try again later.' });
  }

  const { messages } = req.body || {};
  if (!Array.isArray(messages) || messages.length === 0) {
    return res.status(400).json({ error: 'invalid_request', message: 'Messages must be a non-empty array.' });
  }
  if (messages.length > MAX_MESSAGES) {
    return res.status(400).json({ error: 'invalid_request', message: `Conversation may contain at most ${MAX_MESSAGES} messages.` });
  }

  let totalLength = 0;
  for (const message of messages) {
    if (!message || typeof message !== 'object' || !['user', 'assistant'].includes(message.role) || typeof message.content !== 'string') {
      return res.status(400).json({ error: 'invalid_request', message: 'Each message must have a user or assistant role and string content.' });
    }
    const content = message.content.trim();
    if (!content || content.length > MAX_MESSAGE_LENGTH) {
      return res.status(400).json({ error: 'invalid_request', message: `Message content must be between 1 and ${MAX_MESSAGE_LENGTH} characters.` });
    }
    totalLength += content.length;
    if (totalLength > MAX_TOTAL_LENGTH) {
      return res.status(400).json({ error: 'invalid_request', message: 'Conversation is too long.' });
    }
  }

  const apiKey = process.env.GROQ_API_KEY;
  const endpoint = process.env.GROQ_API_URL;
  const model = process.env.GROQ_MODEL;
  if (!apiKey || !endpoint || !model) {
    console.error('Chatbot provider configuration is incomplete.');
    return res.status(503).json({ error: 'chatbot_unavailable', message: 'The chatbot is temporarily unavailable.' });
  }

  let providerUrl;
  try {
    providerUrl = new URL(endpoint);
    if (providerUrl.protocol !== 'https:') throw new Error('HTTPS required');
  } catch {
    console.error('Chatbot provider endpoint configuration is invalid.');
    return res.status(503).json({ error: 'chatbot_unavailable', message: 'The chatbot is temporarily unavailable.' });
  }

  try {
    const providerResponse = await fetch(providerUrl, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        model,
        messages: [
          { role: 'system', content: DEVEX_CONTEXT },
          ...messages.slice(-HISTORY_MESSAGES).map(({ role, content }) => ({ role, content: content.trim() })),
        ],
        max_tokens: 500,
        temperature: 0.7,
      }),
    });

    if (!providerResponse.ok) {
      console.error('Chatbot provider returned a non-success status:', providerResponse.status);
      return res.status(502).json({ error: 'provider_error', message: 'The chatbot could not generate a response. Please try again.' });
    }

    const data = await providerResponse.json();
    const content = data?.choices?.[0]?.message?.content;
    if (typeof content !== 'string' || !content.trim()) {
      console.error('Chatbot provider response did not contain assistant text.');
      return res.status(502).json({ error: 'provider_error', message: 'The chatbot could not generate a response. Please try again.' });
    }

    return res.json({ message: content });
  } catch (error) {
    console.error('Chatbot provider request failed:', error?.name || 'UnknownError');
    return res.status(502).json({ error: 'provider_unavailable', message: 'The chatbot is temporarily unavailable. Please try again.' });
  }
});

module.exports = router;
