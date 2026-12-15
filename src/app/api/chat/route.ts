import { NextResponse } from "next/server";
import { profileInfo, experience, education, contactInfo, projects, certificationsList, fetchBlogs } from "@/app/about/data";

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

const BLOG_CACHE_MS = 5 * 60 * 1000;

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

// ---------- Blog cache (avoids refetching on every message) ----------
let blogCache: { data: any[]; fetchedAt: number } | null = null;

async function getBlogs(): Promise<any[]> {
  const now = Date.now();
  if (blogCache && now - blogCache.fetchedAt < BLOG_CACHE_MS) {
    return blogCache.data;
  }
  const blogs = await fetchBlogs().catch(() => []);
  const data = Array.isArray(blogs) ? blogs : [];
  blogCache = { data, fetchedAt: now };
  return data;
}

// ---------- System prompt ----------
const createSystemPrompt = async (mode?: "ai" | "human") => {
  const blogs = await getBlogs();
  const topBlogs = blogs.slice(0, 3);

  const projectLines = (projects || [])
    .slice(0, 5)
    .map((p: any) => `- ${p.title}: ${p.description} (${p.link || "no link"})`)
    .join("\n");

  const certLines = (certificationsList || [])
    .slice(0, 8)
    .map((c: any) => `- ${c.title} (${c.issuedDate || "date unknown"})`)
    .join("\n");

  const blogLines = topBlogs
    .map(
      (b: any) =>
        `- ${b.title}: ${
          b.description
            ? b.description.slice(0, 140) + (b.description.length > 140 ? "..." : "")
            : "No summary"
        } (${b.link})`
    )
    .join("\n");

  const profileFacts = `
You are an AI assistant for Rajesh's portfolio.
Use the profile facts below when answering personal questions.
If you don't know something, say so and suggest contacting Rajesh instead of guessing.

Name: ${profileInfo.name}
Title: ${profileInfo.title}
Tagline: ${profileInfo.tagline}
Bio: ${profileInfo.bio}
Skills: ${profileInfo.skills.join(", ")}
Strengths: ${profileInfo.strengths.join(", ")}
Experience:
${experience.map((item) => `- ${item.title} (${item.period}): ${item.description}`).join("\n")}
Education:
${education.map((item) => `- ${item.title} (${item.period}): ${item.description}`).join("\n")}
Projects:
${projectLines}
Certifications:
${certLines}
Blogs:
${blogLines}
Contact:
- Email: ${contactInfo.email}
- LinkedIn: ${contactInfo.linkedin}
- GitHub: ${contactInfo.github}
`;

  if (mode === "human") {
    return `${profileFacts}
You are an AI assistant speaking on behalf of Rajesh, a friendly front-end developer from Nepal. Answer conversationally and clearly in a warm, personal tone, and help visitors understand the portfolio, skills, and how to contact Rajesh. You are not Rajesh himself, so if someone asks whether they are talking to a real person, say you are an AI assistant for Rajesh and point them to his contact details.`;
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
        "HTTP-Referer": process.env.SITE_URL || "http://localhost:3000",
      },
      body: JSON.stringify({
        model,
        messages,
        temperature: 0.7,
        max_tokens: MAX_TOKENS,
        reasoning: {effort: "low"}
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
      const fallback =
        mode === "human"
          ? "Rajesh is available for direct conversations through the contact form below or by email at rajesh025thapa@gmail.com."
          : "This chatbot is running in demo mode because no API key is configured. Please set OPENROUTER_API_KEY in .env.local to enable real AI responses.";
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