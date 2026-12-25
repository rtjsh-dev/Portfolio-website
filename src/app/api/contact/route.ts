import { NextResponse } from "next/server";
import nodemailer from "nodemailer";

const LIMITS = { name: 100, email: 200, subject: 150, message: 5000 } as const;

const escapeHtml = (s: string) =>
  s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);

const fail = (message: string, status: number) => NextResponse.json({ success: false, message }, { status });

export async function POST(req: Request) {
  const body = await req.json().catch(() => null);
  if (!body || typeof body !== "object") return fail("That form couldn't be read.", 400);

  // Honeypot: people never see this field. Say yes so bots don't adapt.
  if (body.website) return NextResponse.json({ success: true });

  const fields = {} as Record<keyof typeof LIMITS, string>;
  for (const key of Object.keys(LIMITS) as (keyof typeof LIMITS)[]) {
    const value = typeof body[key] === "string" ? body[key].trim() : "";
    if (!value) return fail(`Please fill in your ${key}.`, 400);
    if (value.length > LIMITS[key]) return fail(`Please keep the ${key} under ${LIMITS[key]} characters.`, 400);
    // Line breaks in a header field could be used to add extra headers.
    fields[key] = key === "message" ? value : value.replace(/[\r\n]+/g, " ");
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(fields.email)) return fail("Please check your email address.", 400);

  const { EMAIL, APP_PW, CONTACT_EMAIL } = process.env;
  if (!EMAIL || !APP_PW || !CONTACT_EMAIL) {
    console.error("Contact form: set EMAIL, APP_PW and CONTACT_EMAIL");
    return fail("The contact form isn't working right now.", 500);
  }

  try {
    const { name, email, subject, message } = fields;
    await nodemailer.createTransport({ service: "gmail", auth: { user: EMAIL, pass: APP_PW } }).sendMail({
      // Gmail only sends as the signed-in account, so replies go through replyTo.
      from: { name: `${name} (portfolio)`, address: EMAIL },
      replyTo: { name, address: email },
      to: CONTACT_EMAIL,
      subject: `[Portfolio] ${subject}`,
      text: `${message}\n\n${name}\n${email}`,
      html: `<p style="white-space:pre-wrap">${escapeHtml(message)}</p><p>${escapeHtml(name)}<br>${escapeHtml(email)}</p>`,
    });
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Contact form: sending failed", error);
    return fail("Your message didn't send.", 502);
  }
}
