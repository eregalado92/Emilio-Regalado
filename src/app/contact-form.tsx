"use client";

import { useState } from "react";

type Status = "idle" | "sending" | "sent" | "error";

export default function ContactForm() {
  const [status, setStatus] = useState<Status>("idle");
  const [errorMessage, setErrorMessage] = useState("");

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const data = Object.fromEntries(new FormData(form));

    setStatus("sending");
    setErrorMessage("");

    try {
      const response = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });

      if (response.ok) {
        form.reset();
        setStatus("sent");
        return;
      }

      const body = await response.json().catch(() => null);
      const firstIssue = body?.issues
        ? Object.values(body.issues).flat()[0]
        : null;
      setErrorMessage(
        typeof firstIssue === "string"
          ? firstIssue
          : "Something went wrong. Please try again.",
      );
      setStatus("error");
    } catch {
      setErrorMessage("Network error. Please try again.");
      setStatus("error");
    }
  }

  const inputClass =
    "w-full rounded-lg border border-zinc-300 bg-transparent px-4 py-3 text-zinc-900 placeholder:text-zinc-500 focus:border-zinc-500 focus:outline-none dark:border-zinc-700 dark:text-zinc-50";

  return (
    <form
      onSubmit={handleSubmit}
      className="flex w-full max-w-xl flex-col gap-4"
    >
      <input
        type="text"
        name="company"
        tabIndex={-1}
        autoComplete="off"
        aria-hidden="true"
        className="absolute left-[-9999px]"
      />
      <h2 className="text-2xl font-semibold text-zinc-900 dark:text-zinc-50">
        Get in touch
      </h2>
      <input
        name="name"
        placeholder="Your name"
        required
        maxLength={100}
        className={inputClass}
      />
      <input
        name="email"
        type="email"
        placeholder="Your email"
        required
        className={inputClass}
      />
      <textarea
        name="message"
        placeholder="Your message"
        required
        minLength={10}
        maxLength={5000}
        rows={5}
        className={inputClass}
      />
      <button
        type="submit"
        disabled={status === "sending"}
        className="self-start rounded-full bg-zinc-900 px-6 py-3 text-sm font-medium text-white hover:bg-zinc-700 disabled:opacity-50 dark:bg-zinc-50 dark:text-zinc-900 dark:hover:bg-zinc-200"
      >
        {status === "sending" ? "Sending..." : "Send message"}
      </button>
      {status === "sent" && (
        <p className="text-green-600 dark:text-green-400">
          Thanks! Your message was sent.
        </p>
      )}
      {status === "error" && (
        <p className="text-red-600 dark:text-red-400">{errorMessage}</p>
      )}
    </form>
  );
}
