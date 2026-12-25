"use client";

import { CircleAlert } from "lucide-react";
import { useRef, useState } from "react";
import { site } from "@/content/site";

type Status = { kind: "idle" | "sending" | "sent" | "failed"; message?: string };

const fields = [
  { name: "name", label: "Name", autoComplete: "name", maxLength: 100, missing: "Enter your name." },
  {
    name: "email",
    label: "Email",
    type: "email",
    autoComplete: "email",
    maxLength: 200,
    missing: "Enter your email address, so I can reply.",
  },
  { name: "subject", label: "Subject", maxLength: 150, wide: true, missing: "Enter a subject." },
  { name: "message", label: "Message", maxLength: 5000, wide: true, long: true, missing: "Write a message." },
] as const;
type Name = (typeof fields)[number]["name"];
type Errors = Partial<Record<Name, string>>;

const check = (name: Name, value: string) => {
  const text = value.trim();
  if (!text) return fields.find((field) => field.name === name)!.missing;
  if (name === "email" && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(text)) {
    return "That email address looks incomplete. It should look like name@example.com.";
  }
};

export function ContactForm() {
  const form = useRef<HTMLFormElement>(null);
  const [status, setStatus] = useState<Status>({ kind: "idle" });
  const [errors, setErrors] = useState<Errors>({});
  const review = (name: Name, value: string) => setErrors((all) => ({ ...all, [name]: check(name, value) }));

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (status.kind === "sending" || !form.current) return;
    const data = Object.fromEntries(new FormData(form.current)) as Record<Name, string>;
    const found: Errors = {};
    for (const { name } of fields) {
      const problem = check(name, data[name]);
      if (problem) found[name] = problem;
    }
    setErrors(found);
    const first = fields.find(({ name }) => found[name]);
    if (first) {
      setStatus({ kind: "idle" });
      form.current.querySelector<HTMLElement>(`[name="${first.name}"]`)?.focus();
      return;
    }

    setStatus({ kind: "sending" });
    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
      const body = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(body.message);
      form.current?.reset();
      setStatus({ kind: "sent", message: "Message sent. I'll reply to the email address you gave." });
    } catch (error) {
      const reason = error instanceof Error && error.message ? error.message : "Your message didn't send.";
      setStatus({ kind: "failed", message: `${reason} You can email me at ${site.email} instead.` });
    }
  }

  return (
    <form ref={form} onSubmit={submit} noValidate className="grid gap-x-(--gap) gap-y-6 sm:grid-cols-2">
      {fields.map((field) => {
        const { name, label, maxLength } = field;
        const error = errors[name];
        const shared = {
          id: name,
          name,
          maxLength,
          required: true,
          className: "field",
          "aria-invalid": Boolean(error),
          "aria-describedby": error ? `${name}-error` : undefined,
          // Say nothing until someone has typed and moved on, then clear it as soon as it's fixed.
          onBlur: (e: React.FocusEvent<HTMLInputElement | HTMLTextAreaElement>) =>
            e.target.value.trim() && review(name, e.target.value),
          onChange: (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
            error && review(name, e.target.value),
        };
        return (
          <div key={name} className={"wide" in field ? "sm:col-span-2" : ""}>
            <label htmlFor={name} className="font-semibold">
              {label}
            </label>
            {"long" in field ? (
              <textarea {...shared} rows={6} />
            ) : (
              <input
                {...shared}
                type={"type" in field ? field.type : "text"}
                autoComplete={"autoComplete" in field ? field.autoComplete : undefined}
              />
            )}
            {error && (
              <p id={`${name}-error`} className="mt-2 flex items-start gap-2 font-semibold text-error">
                <CircleAlert className="mt-1 size-4.5 shrink-0" aria-hidden="true" />
                {error}
              </p>
            )}
          </div>
        );
      })}
      {/* Hidden from people. Bots that fill every field give themselves away. */}
      <input name="website" tabIndex={-1} autoComplete="off" aria-hidden="true" className="hidden" />
      <div className="sm:col-span-2">
        <p className="mb-5 text-muted">All fields are required.</p>
        <button type="submit" className="button" disabled={status.kind === "sending"}>
          {status.kind === "sending" ? "Sending…" : "Send message"}
        </button>
        <p role="status" className={`mt-4 ${status.kind === "failed" ? "font-semibold" : ""}`}>
          {status.message}
        </p>
      </div>
    </form>
  );
}
