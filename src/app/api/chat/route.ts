import { NextResponse } from "next/server";
import { certifications } from "@/content/certifications";
import { projects } from "@/content/projects";
import { education, experience, intro, site, skills, socials } from "@/content/site";

type ChatHistoryItem = {
  role: "user" | "assistant";
  content: string;
};

type ChatRequestBody = {
  mode?: "ai" | "human";
  message: string;
  history?: ChatHistoryItem[];
};

type ChatMessage = { role: "system" | "user" | "assistant"; content: string };

// ---------- Config ----------
// Tried in order. If the first fails or returns nothing, the next one is used.
const MODELS = ["meta/muse-ember-1.1:free", "openrouter/free"];

const MAX_MESSAGE_LENGTH = 1000;
const MAX_HISTORY_ITEMS = 10;
const MAX_TOKENS = 1500; // reasoning models can burn tokens on "thinking" before answering

const RATE_LIMIT_MAX = 15; // requests per IP...
const RATE_LIMIT_WINDOW_MS = 10 * 60 * 1000; // ...per 10 minutes

const FRIENDLY_ERROR =
  "The AI is unavailable right now. Please try again later or contact Rajesh directly.";

// ---------- Simple in-memory rate limiter ----------
// Note: resets on server restart and isn't shared between serverless instances.
// Good enough for a portfolio; use Upstash Ratelimit if you need something stricter.
const rateLimitStore = new Map<string, { count: number; resetAt: number }>();

function isRateLimited(ip: string): boolean {
  const now = Date.now();

  if (rateLimitStore.size > 1000) {
    for (const [key, value] of rateLimitStore) {
      if (value.resetAt < now) rateLimitStore.delete(key);
    }
  }

  const entry = rateLimitStore.get(ip);
  if (!entry || entry.resetAt < now) {
    rateLimitStore.set(ip, { count: 1, resetAt: now + RATE_LIMIT_WINDOW_MS });
    return false;
  }

  entry.count += 1;
  return entry.count > RATE_LIMIT_MAX;
}

// ---------- System prompt ----------
const createSystemPrompt = async (mode?: "ai" | "human") => {
  const projectLines = projects
    .map((p) => `- ${p.title}: ${p.intro} Built with ${p.stack.join(", ")}. Live: ${p.live} Source: ${p.source}`)
    .join("\n");
  const certLines = certifications
    .map((c) => `- ${c.title}, ${c.issuer} (${c.issued || "date not given"})`)
    .join("\n");
  const timeline = (items: typeof experience) =>
    items.map((i) => `- ${i.title}, ${i.org} (${i.period}): ${i.description}`).join("\n");

  const profileFacts = `
You are an AI assistant for Rajesh's portfolio.
Use the profile facts below when answering personal questions.
If you don't know something, say so and suggest contacting Rajesh instead of guessing.
Reply in plain text without Markdown, because the chat window shows it as written.

Name: ${site.name}
Title: ${site.role}
From: ${site.place}
Bio, in Rajesh's words: ${intro}
Skills: ${skills.join(", ")}
Today is ${new Date().toISOString().slice(0, 10)}.
Experience (a role is still held if it says Present or its end month has not passed):
${timeline(experience)}
Education:
${timeline(education)}
Projects:
${projectLines}
Certificates:
${certLines}
Contact:
- Email: ${site.email}
${socials.map((s) => `- ${s.label}: ${s.href}`).join("\n")}
`;

  if (mode === "human") {
    return `${profileFacts}
You are an AI assistant speaking on behalf of Rajesh, a friendly full-stack developer from Nepal. Answer conversationally and clearly in a warm, personal tone, and help visitors understand the portfolio, skills, and how to contact Rajesh. You are not Rajesh himself, so if someone asks whether they are talking to a real person, say you are an AI assistant for Rajesh and point them to his contact details.`;
  }

  return `${profileFacts}
You are a helpful AI assistant for a developer portfolio. Answer clearly, assist with questions about projects, technologies, or collaboration, and keep responses concise and friendly.`;
};

// ---------- Helpers ----------
function extractReply(data: any): string {
  const raw = data?.choices?.[0]?.message?.content;

  if (typeof raw === "string") return raw.trim();

  // Some models return content as an array of parts
  if (Array.isArray(raw)) {
    return raw
      .map((part: any) => (typeof part === "string" ? part : part?.text ?? ""))
      .join("")
      .trim();
  }

  return "";
}

async function callModel(
  model: string,
  messages: ChatMessage[],
  apiKey: string
): Promise<string | null> {
  try {
    const response = await fetch("https://openrouter.ai/api/v1/chat/completions", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${apiKey}`,
        "HTTP-Referer": process.env.SITE_URL || site.url,
      },
      body: JSON.stringify({
        model,
        messages,
        temperature: 0.7,
        max_tokens: MAX_TOKENS,
        reasoning: { effort: "low" }
      }),
    });

    if (!response.ok) {
      console.error(`Chat upstream error [${model}]`, response.status, await response.text());
      return null;
    }

    const data = await response.json();

    // OpenRouter sometimes returns an error object with a 200 status
    if (data?.error) {
      console.error(`Chat error in body [${model}]`, JSON.stringify(data.error));
      return null;
    }

    const reply = extractReply(data);
    if (!reply) {
      // Helps diagnose empty replies (e.g. finish_reason "length" from reasoning models)
      console.error(`Empty reply [${model}]`, JSON.stringify(data));
      return null;
    }

    return reply;
  } catch (error) {
    console.error(`Chat request failed [${model}]`, error);
    return null;
  }
}

// ---------- Route handler ----------
export async function POST(req: Request) {
  try {
    const ip = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "unknown";
    if (isRateLimited(ip)) {
      return NextResponse.json({
        reply: "You're sending messages quite quickly. Please wait a few minutes and try again.",
      });
    }

    const { mode, message, history } = (await req.json()) as ChatRequestBody;

    if (!message || typeof message !== "string") {
      return NextResponse.json({ error: "Message content is required." }, { status: 400 });
    }

    if (message.length > MAX_MESSAGE_LENGTH) {
      return NextResponse.json({
        reply: `Your message is too long. Please keep it under ${MAX_MESSAGE_LENGTH} characters.`,
      });
    }

    // Prefer the new name, but keep working with your existing .env.local
    const apiKey = process.env.OPENROUTER_API_KEY ?? process.env.OPENAI_API_KEY;
    if (!apiKey) {
      console.error("Chat: set OPENROUTER_API_KEY");
      const fallback =
        mode === "human"
          ? `Rajesh is available through the contact page or by email at ${site.email}.`
          : `The chat is switched off right now. You can email Rajesh at ${site.email}.`;
      return NextResponse.json({ reply: fallback });
    }

    // Only allow user/assistant roles from the client so visitors can't inject system prompts
    const safeHistory: ChatMessage[] = Array.isArray(history)
      ? history
        .filter(
          (item) =>
            item &&
            (item.role === "user" || item.role === "assistant") &&
            typeof item.content === "string"
        )
        .slice(-MAX_HISTORY_ITEMS)
        .map((item) => ({
          role: item.role,
          content: item.content.slice(0, MAX_MESSAGE_LENGTH),
        }))
      : [];

    const systemPrompt = await createSystemPrompt(mode);
    const messages: ChatMessage[] = [
      { role: "system", content: systemPrompt },
      ...safeHistory,
      { role: "user", content: message },
    ];

    for (const model of MODELS) {
      const reply = await callModel(model, messages, apiKey);
      if (reply) {
        return NextResponse.json({ reply });
      }
    }

    // Every model failed: return 200 with a friendly message so the UI displays it
    return NextResponse.json({ reply: FRIENDLY_ERROR });
  } catch (error) {
    console.error("Chat route error", error);
    return NextResponse.json({ reply: FRIENDLY_ERROR });
  }
}