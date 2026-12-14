"use client";

import { useState } from "react";

const TOPICS = [
  { value: "role", label: "Full-time role" },
  { value: "contract", label: "Contract" },
  { value: "hello", label: "Just saying hi" },
] as const;

type Topic = (typeof TOPICS)[number]["value"];

const EMAIL_RE = /^[^@\s]+@[^@\s]+\.[^@\s]+$/;
const MAX = 5000;

export default function Contact() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [topic, setTopic] = useState<Topic>("role");
  const [message, setMessage] = useState("");
  const [sending, setSending] = useState(false);
  const [response, setResponse] = useState<{
    code: string;
    body: string;
    ok: boolean;
  } | null>(null);

  const emailOk = !email.trim() || EMAIL_RE.test(email.trim());
  const shortMsg =
    message.trim().length > 40
      ? message.trim().slice(0, 40) + "…"
      : message.trim();

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const company = (form.elements.namedItem("company") as HTMLInputElement)
      .value;

    setSending(true);
    setResponse({ code: "…", body: "sending", ok: true });

    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, email, topic, message, company }),
      });
      const body = await res.json().catch(() => ({}));
      setResponse({
        code: `${res.status} ${res.statusText || (res.ok ? "OK" : "Error")}`,
        body: JSON.stringify(body, null, 2),
        ok: res.ok,
      });
      if (res.ok) {
        setName("");
        setEmail("");
        setMessage("");
      }
    } catch {
      setResponse({
        code: "Network error",
        body: "Please check your connection and try again.",
        ok: false,
      });
    } finally {
      setSending(false);
    }
  }

  return (
    <section id="contact">
      <div className="cwrap">
        <div className="chead">
          <div>
            <div className="eyebrow">contact</div>
            <h2>Let&apos;s talk</h2>
            <p className="lead">
              The form builds a real request to my API. Watch it on the right as
              you type, then send it and see the real response.
            </p>
          </div>
          <div className="cmeta">
            <span>
              <i className="dot" />
              Open to roles
            </span>
            <a
              href="https://www.linkedin.com/in/emilio-regalado"
              target="_blank"
              rel="noopener noreferrer"
            >
              LinkedIn
            </a>
            <a
              href="https://github.com/eregalado92"
              target="_blank"
              rel="noopener noreferrer"
            >
              GitHub
            </a>
            <a href="/Emilio_Regalado_Resume.pdf" download>
              Résumé
            </a>
          </div>
        </div>

        <div className="cgrid">
          <form className="glass" onSubmit={handleSubmit}>
            <input
              type="text"
              name="company"
              tabIndex={-1}
              autoComplete="off"
              aria-hidden="true"
              className="hp"
            />

            <div className="row2">
              <div className="fld">
                <label htmlFor="c-name">Name</label>
                <input
                  id="c-name"
                  autoComplete="name"
                  placeholder="Jordan Lee"
                  required
                  maxLength={100}
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                />
              </div>
              <div className="fld">
                <label htmlFor="c-email">Email</label>
                <input
                  id="c-email"
                  type="email"
                  autoComplete="email"
                  placeholder="you@company.com"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                />
              </div>
            </div>

            <fieldset>
              <legend>Topic</legend>
              <div className="topics">
                {TOPICS.map((t) => (
                  <span key={t.value}>
                    <input
                      type="radio"
                      name="topic"
                      id={`c-${t.value}`}
                      value={t.value}
                      checked={topic === t.value}
                      onChange={() => setTopic(t.value)}
                    />
                    <label htmlFor={`c-${t.value}`}>{t.label}</label>
                  </span>
                ))}
              </div>
            </fieldset>

            <div className="fld">
              <label htmlFor="c-msg">Message</label>
              <textarea
                id="c-msg"
                rows={5}
                required
                minLength={10}
                maxLength={MAX}
                placeholder="Tell me about the role, team or project..."
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" && (e.ctrlKey || e.metaKey))
                    e.currentTarget.form?.requestSubmit();
                }}
              />
            </div>

            <div className="frow">
              <span className="cnt">
                {message.length} / {MAX}
              </span>
              <button type="submit" className="send" disabled={sending}>
                {sending ? "Sending..." : "Send message"} <kbd>Ctrl ↵</kbd>
              </button>
            </div>
          </form>

          <div className="preq" aria-label="Live request preview">
            <div className="bar">
              <b>POST</b>/api/contact<span>live preview</span>
            </div>
            <pre aria-hidden="true">
              <span className="h">Content-Type: application/json</span>
              {"\n\n{\n  "}
              <span className="k">&quot;name&quot;</span>:{" "}
              <span className="v">&quot;{name.trim()}&quot;</span>
              {",\n  "}
              <span className="k">&quot;email&quot;</span>:{" "}
              <span className={emailOk ? "v" : "e"}>
                &quot;{email.trim()}&quot;
              </span>
              {!emailOk && <span className="e"> ← not an email yet</span>}
              {",\n  "}
              <span className="k">&quot;topic&quot;</span>:{" "}
              <span className="v">&quot;{topic}&quot;</span>
              {",\n  "}
              <span className="k">&quot;message&quot;</span>:{" "}
              <span className="v">&quot;{shortMsg}&quot;</span>
              <span className="h">{`  // ${message.trim().length} chars`}</span>
              {"\n}"}
            </pre>
            <div
              className={`res ${response && !response.ok ? "bad" : ""}`}
              aria-live="polite"
            >
              {response ? (
                <>
                  <b>{response.code}</b>
                  {"\n" + response.body}
                </>
              ) : (
                "// the real response appears here"
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
