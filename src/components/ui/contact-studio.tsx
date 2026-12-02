"use client";

import * as React from "react";
import {
  AlertCircle,
  ArrowUpRight,
  Check,
  Copy,
  Loader2,
  Mail,
  RotateCcw,
  Send,
} from "lucide-react";
import type { Section7ContactData } from "@/data/section7";

interface FormErrors {
  name?: string;
  email?: string;
  message?: string;
}

type DeliveryStatus = "sent" | "activation_pending" | "failed";
type DeliveryTransport = "smtp" | "resend" | "formsubmit" | "fallback";

interface SubmittedReceipt {
  refId: string;
  name: string;
  email: string;
  scope: string;
  timeline: string;
  message: string;
  deliveryStatus: DeliveryStatus;
  deliveryNote: string;
  transport: DeliveryTransport;
}

interface ContactApiResponse {
  ok?: boolean;
  delivered?: boolean;
  transport?: "smtp" | "resend" | "client-formsubmit" | "honeypot";
  endpoint?: string;
  refId?: string;
  error?: string;
}

interface FormSubmitResponse {
  success?: boolean | string;
  message?: string;
}

interface BriefPayload {
  refId: string;
  name: string;
  email: string;
  scope: string;
  timeline: string;
  message: string;
  honeypot: string;
}

function isValidEmail(value: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.trim());
}

function buildMailtoHref(
  recipient: string,
  receipt: { name: string; email: string; scope: string; timeline: string; message: string }
): string {
  const subject = encodeURIComponent(
    `[${receipt.scope}] Project inquiry from ${receipt.name}`
  );
  const body = encodeURIComponent(
    `Hi Manojkumar,\n\nName: ${receipt.name}\nReply-to: ${receipt.email}\nScope: ${receipt.scope}\nTimeline: ${receipt.timeline}\n\nProject brief:\n${receipt.message}\n`
  );
  return `mailto:${recipient}?subject=${subject}&body=${body}`;
}

function formatReceiptText(r: SubmittedReceipt): string {
  return [
    `Reference: ${r.refId}`,
    `From: ${r.name} <${r.email}>`,
    `Scope: ${r.scope}`,
    `Timeline: ${r.timeline}`,
    "",
    r.message,
  ].join("\n");
}

async function dispatchContactBrief(
  payload: BriefPayload,
  recipientEmail: string
): Promise<{
  status: DeliveryStatus;
  note: string;
  transport: DeliveryTransport;
  validationError?: string;
}> {
  let apiData: ContactApiResponse = {};

  try {
    const apiResponse = await fetch("/api/contact", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        refId: payload.refId,
        name: payload.name,
        email: payload.email,
        scope: payload.scope,
        timeline: payload.timeline,
        message: payload.message,
        _honey: payload.honeypot,
      }),
    });

    try {
      apiData = (await apiResponse.json()) as ContactApiResponse;
    } catch {
      apiData = {};
    }

    if (!apiResponse.ok) {
      if (apiResponse.status === 400 || apiResponse.status === 429) {
        return {
          status: "failed",
          note:
            apiData.error ||
            "Please check your form details and try again.",
          transport: "fallback",
          validationError:
            apiData.error ||
            "Please check your form details and try again.",
        };
      }

      return {
        status: "failed",
        note:
          apiData.error ||
          "Mail server encountered an issue. You can retry below or open your mail app.",
        transport: "smtp",
      };
    }
  } catch {
    return {
      status: "failed",
      note: "Could not reach the server endpoint. Use Retry Send or Open in Mail App below.",
      transport: "fallback",
    };
  }

  if (apiData.delivered) {
    return {
      status: "sent",
      note: `Delivered directly to ${recipientEmail}.`,
      transport: apiData.transport === "smtp" ? "smtp" : "resend",
    };
  }

  const endpoint =
    apiData.endpoint ||
    `https://formsubmit.co/ajax/${recipientEmail}`;

  try {
    const pageUrl =
      typeof window !== "undefined" && window.location.origin !== "null"
        ? window.location.href
        : "";

    const relayResponse = await fetch(endpoint, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json",
      },
      body: JSON.stringify({
        name: payload.name,
        email: payload.email,
        _replyto: payload.email,
        _subject: `[${payload.scope}] Project brief from ${payload.name} (${payload.refId})`,
        _template: "table",
        _captcha: "false",
        _honey: payload.honeypot,
        ...(pageUrl ? { _url: pageUrl } : {}),
        "Focus Area": payload.scope,
        "Target Timeline": payload.timeline,
        "Reference ID": payload.refId,
        message: payload.message,
      }),
    });

    const rawText = await relayResponse.text();
    let parsed: FormSubmitResponse = {};
    try {
      parsed = JSON.parse(rawText) as FormSubmitResponse;
    } catch {
      parsed = {};
    }

    const messageText =
      typeof parsed.message === "string" ? parsed.message.trim() : "";
    const succeeded =
      relayResponse.ok &&
      (parsed.success === true || parsed.success === "true");

    if (succeeded) {
      return {
        status: "sent",
        note: `Delivered directly to ${recipientEmail}.`,
        transport: "formsubmit",
      };
    }

    if (/activat/i.test(messageText) || /activat/i.test(rawText)) {
      return {
        status: "activation_pending",
        note: `One-time verification sent to ${recipientEmail}: open that inbox (check Spam too), click "Activate Form", then click Retry Send below.`,
        transport: "formsubmit",
      };
    }

    return {
      status: "failed",
      note:
        messageText ||
        "Direct mail relay did not confirm delivery. You can Retry Send or use Open in Mail App below.",
      transport: "formsubmit",
    };
  } catch {
    return {
      status: "failed",
      note: "Network error reaching direct mail relay. Retry below or send via your mail client.",
      transport: "fallback",
    };
  }
}

export function ContactStudio({ data }: { data: Section7ContactData }) {
  const formId = React.useId().replace(/:/g, "");
  const [name, setName] = React.useState("");
  const [email, setEmail] = React.useState("");
  const [scope, setScope] = React.useState(data.scopes[0] ?? "Gen AI / LLM App");
  const [timeline, setTimeline] = React.useState(
    data.timelines[0] ?? "Immediate"
  );
  const [message, setMessage] = React.useState("");
  const [honeypot, setHoneypot] = React.useState("");
  const [errors, setErrors] = React.useState<FormErrors>({});
  const [submitError, setSubmitError] = React.useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = React.useState(false);
  const [receipt, setReceipt] = React.useState<SubmittedReceipt | null>(null);

  const [copiedEmail, setCopiedEmail] = React.useState(false);
  const [copiedBrief, setCopiedBrief] = React.useState(false);

  const copyTimerRef = React.useRef<number>(0);
  const briefTimerRef = React.useRef<number>(0);
  const ticketSeqRef = React.useRef<number>(1);

  React.useEffect(() => {
    return () => {
      window.clearTimeout(copyTimerRef.current);
      window.clearTimeout(briefTimerRef.current);
    };
  }, []);

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText(data.email);
      setCopiedEmail(true);
      window.clearTimeout(copyTimerRef.current);
      copyTimerRef.current = window.setTimeout(() => setCopiedEmail(false), 2200);
    } catch {
      // Clipboard blocked in restricted contexts; mailto button remains available.
    }
  };

  const handleCopyBrief = async (item: SubmittedReceipt) => {
    try {
      await navigator.clipboard.writeText(formatReceiptText(item));
      setCopiedBrief(true);
      window.clearTimeout(briefTimerRef.current);
      briefTimerRef.current = window.setTimeout(() => setCopiedBrief(false), 2200);
    } catch {
      // Ignore clipboard denials gracefully.
    }
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (isSubmitting) return;

    const nextErrors: FormErrors = {};

    if (name.trim().length < 2) {
      nextErrors.name = "Please enter your name (at least 2 characters).";
    }
    if (!isValidEmail(email)) {
      nextErrors.email = "Please enter a valid email address.";
    }
    if (message.trim().length < 10) {
      nextErrors.message =
        "Please share a short brief (at least 10 characters).";
    }

    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      return;
    }

    setErrors({});
    setSubmitError(null);
    setIsSubmitting(true);

    const seq = String(ticketSeqRef.current).padStart(2, "0");
    const refId = `MK-${seq}`;
    const trimmedName = name.trim();
    const trimmedEmail = email.trim();
    const trimmedMessage = message.trim();

    const outcome = await dispatchContactBrief(
      {
        refId,
        name: trimmedName,
        email: trimmedEmail,
        scope,
        timeline,
        message: trimmedMessage,
        honeypot,
      },
      data.email
    );

    setIsSubmitting(false);

    if (outcome.validationError) {
      setSubmitError(outcome.validationError);
      return;
    }

    ticketSeqRef.current += 1;
    setReceipt({
      refId,
      name: trimmedName,
      email: trimmedEmail,
      scope,
      timeline,
      message: trimmedMessage,
      deliveryStatus: outcome.status,
      deliveryNote: outcome.note,
      transport: outcome.transport,
    });

    if (outcome.status === "sent") {
      setName("");
      setEmail("");
      setMessage("");
      setHoneypot("");
    }
  };

  const handleRetrySend = async () => {
    if (!receipt || isSubmitting) return;
    setIsSubmitting(true);

    const outcome = await dispatchContactBrief(
      {
        refId: receipt.refId,
        name: receipt.name,
        email: receipt.email,
        scope: receipt.scope,
        timeline: receipt.timeline,
        message: receipt.message,
        honeypot,
      },
      data.email
    );

    setIsSubmitting(false);

    setReceipt((prev) =>
      prev
        ? {
            ...prev,
            deliveryStatus: outcome.status,
            deliveryNote: outcome.note,
            transport: outcome.transport,
          }
        : prev
    );

    if (outcome.status === "sent") {
      setName("");
      setEmail("");
      setMessage("");
      setHoneypot("");
    }
  };

  const handleResetComposer = () => {
    if (receipt && receipt.deliveryStatus !== "sent") {
      setName(receipt.name);
      setEmail(receipt.email);
      setScope(receipt.scope);
      setTimeline(receipt.timeline);
      setMessage(receipt.message);
    } else {
      setName("");
      setEmail("");
      setMessage("");
    }
    setReceipt(null);
    setErrors({});
    setSubmitError(null);
    setCopiedBrief(false);
  };

  return (
    <section
      id="section-7"
      aria-labelledby="section-7-heading"
      className="relative w-full border-t border-[rgb(23_20_18_/_0.13)] bg-[#f6f4f0] text-[#171412]"
    >
      {/* Subtle 24px dot-paper background consistent with Sections 2-6 */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-45"
        style={{
          backgroundImage:
            "radial-gradient(rgb(23 20 18 / 0.14) 1px, transparent 1.1px)",
          backgroundSize: "24px 24px",
        }}
      />

      <div className="relative mx-auto w-full max-w-[1440px] px-4 py-16 sm:px-6 sm:py-20 lg:px-10 lg:py-24">
        {/* Top Availability Row */}
        <div
          className={`flex flex-wrap items-center gap-4 ${
            data.eyebrow
              ? "justify-between border-b border-[rgb(23_20_18_/_0.13)] pb-6"
              : "justify-end"
          }`}
        >
          {data.eyebrow ? (
            <div className="flex items-center gap-2.5 font-[family-name:var(--font-ibm-plex-mono)] text-[11px] font-medium tracking-[0.16em] text-[#77716e] uppercase">
              <span
                className="size-1.5 rounded-full bg-[#ff4829]"
                aria-hidden="true"
              />
              <span>{data.eyebrow}</span>
            </div>
          ) : null}

          <div className="inline-flex items-center gap-2 rounded-full border border-[rgb(23_20_18_/_0.14)] bg-[#fbf9f5] px-3.5 py-1.5 font-[family-name:var(--font-ibm-plex-mono)] text-[10.5px] font-medium tracking-[0.06em] text-[#171412]">
            <span
              className="size-1.5 rounded-full bg-[#ff4829]"
              aria-hidden="true"
            />
            <span>{data.availabilityLabel}</span>
          </div>
        </div>

        {/* Two-Column Editorial Contact Grid */}
        <div className="mt-8 grid grid-cols-1 gap-10 lg:mt-10 lg:grid-cols-12 lg:gap-14">
          {/* Left Column: Direct Details & Channels */}
          <div className="flex flex-col justify-between gap-8 lg:col-span-5">
            <div>
              <h2
                id="section-7-heading"
                className="font-[family-name:var(--font-figtree)] text-3xl font-semibold tracking-[-0.03em] text-[#171412] sm:text-4xl lg:text-[46px] lg:leading-[1.08]"
              >
                {data.headline}
              </h2>
              <p className="mt-4 max-w-md text-sm leading-relaxed text-[#77716e] sm:text-base">
                {data.description}
              </p>

              <ul className="mt-6 grid gap-2">
                {data.guarantees.map((item) => (
                  <li
                    key={item}
                    className="flex items-center gap-2.5 text-sm font-medium text-[#171412]"
                  >
                    <span
                      className="size-1.5 shrink-0 rounded-full bg-[#ff4829]"
                      aria-hidden="true"
                    />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="space-y-4">
              {/* Direct Email Card */}
              <div className="rounded-2xl border border-[rgb(23_20_18_/_0.15)] bg-[#fbf9f5] p-5 shadow-[0_14px_32px_-24px_rgba(23,20,18,0.22)]">
                <div className="flex items-center justify-between gap-2 font-[family-name:var(--font-ibm-plex-mono)] text-[10.5px] tracking-[0.12em] text-[#77716e] uppercase">
                  <span>Direct Inbox</span>
                  <span>{data.responseTime}</span>
                </div>

                <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
                  <a
                    href={`mailto:${data.email}`}
                    className="min-w-0 break-all font-[family-name:var(--font-figtree)] text-base font-semibold tracking-[-0.015em] text-[#171412] transition-colors hover:text-[#ff4829] sm:text-xl"
                  >
                    {data.email}
                  </a>

                  <button
                    type="button"
                    onClick={handleCopyEmail}
                    aria-label={
                      copiedEmail
                        ? "Email copied to clipboard"
                        : "Copy contact email address"
                    }
                    className="inline-flex shrink-0 items-center gap-1.5 rounded-full border border-[rgb(23_20_18_/_0.16)] bg-[#efe9df] px-3 py-1.5 font-[family-name:var(--font-ibm-plex-mono)] text-[10.5px] font-medium text-[#171412] transition-colors hover:border-[#ff4829] hover:text-[#ff4829]"
                  >
                    {copiedEmail ? (
                      <>
                        <Check className="size-3.5 text-[#ff4829]" aria-hidden="true" />
                        <span>Copied</span>
                      </>
                    ) : (
                      <>
                        <Copy className="size-3.5" aria-hidden="true" />
                        <span>Copy</span>
                      </>
                    )}
                  </button>
                </div>

                <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2 font-[family-name:var(--font-ibm-plex-mono)] text-[10px] tracking-[0.06em] text-[#77716e]">
                  <span>{data.location}</span>
                  {data.phone ? (
                    <a
                      href={`tel:${data.phone.replace(/\s+/g, "")}`}
                      className="text-[#171412] transition-colors hover:text-[#ff4829]"
                    >
                      {data.phone}
                    </a>
                  ) : null}
                </div>
              </div>

              {/* Social Links Grid */}
              <div
                className={`grid grid-cols-1 gap-2.5 ${
                  data.channels.length <= 2 ? "sm:grid-cols-2" : "sm:grid-cols-3"
                }`}
              >
                {data.channels.map((ch) => (
                  <a
                    key={ch.label}
                    href={ch.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="group flex items-center justify-between gap-2 rounded-xl border border-[rgb(23_20_18_/_0.14)] bg-[#fbf9f5] px-4 py-3 text-sm font-medium text-[#171412] transition-colors hover:border-[#ff4829] hover:bg-[#efe9df]"
                  >
                    <div className="min-w-0">
                      <span className="block font-semibold tracking-tight">
                        {ch.label}
                      </span>
                      <span className="block truncate font-[family-name:var(--font-ibm-plex-mono)] text-[9.5px] text-[#77716e]">
                        {ch.handle}
                      </span>
                    </div>
                    <ArrowUpRight
                      className="size-4 shrink-0 text-[#77716e] transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-[#ff4829]"
                      aria-hidden="true"
                    />
                  </a>
                ))}
              </div>
            </div>
          </div>

          {/* Right Column: Interactive Inquiry Composer */}
          <div className="lg:col-span-7">
            <div className="rounded-2xl border border-[rgb(23_20_18_/_0.16)] bg-[#fbf9f5] p-6 shadow-[0_24px_54px_-28px_rgba(23,20,18,0.24)] sm:p-8 lg:p-10">
              {receipt ? (
                <div
                  role="status"
                  aria-live="polite"
                  className="space-y-6"
                >
                  <div className="flex flex-wrap items-start justify-between gap-4 border-b border-[rgb(23_20_18_/_0.12)] pb-5">
                    <div className="max-w-lg">
                      <span
                        className={
                          "inline-flex items-center gap-1.5 rounded-full px-3 py-1 font-[family-name:var(--font-ibm-plex-mono)] text-[10.5px] font-medium tracking-[0.08em] uppercase " +
                          (receipt.deliveryStatus === "sent"
                            ? "bg-emerald-600/12 text-emerald-900"
                            : "bg-[#ff4829]/12 text-[#ff4829]")
                        }
                      >
                        {receipt.deliveryStatus === "sent" ? (
                          <Check className="size-3.5" aria-hidden="true" />
                        ) : (
                          <AlertCircle className="size-3.5" aria-hidden="true" />
                        )}
                        {receipt.deliveryStatus === "sent"
                          ? `Brief Sent · ${receipt.refId}`
                          : receipt.deliveryStatus === "activation_pending"
                            ? `Activation Needed · ${receipt.refId}`
                            : `Delivery Issue · ${receipt.refId}`}
                      </span>
                      <h3 className="mt-3 font-[family-name:var(--font-figtree)] text-2xl font-semibold tracking-[-0.02em] text-[#171412]">
                        {receipt.deliveryStatus === "sent"
                          ? "Project brief delivered cleanly."
                          : receipt.deliveryStatus === "activation_pending"
                            ? "Confirm FormSubmit activation once."
                            : "Direct email relay needs attention."}
                      </h3>
                      <p className="mt-1.5 text-sm leading-relaxed text-[#77716e]">
                        {receipt.deliveryNote}
                      </p>
                    </div>

                    <button
                      type="button"
                      onClick={handleResetComposer}
                      disabled={isSubmitting}
                      className="inline-flex shrink-0 items-center gap-1.5 rounded-full border border-[rgb(23_20_18_/_0.16)] bg-[#efe9df] px-3.5 py-1.5 font-[family-name:var(--font-ibm-plex-mono)] text-[10.5px] font-medium text-[#171412] transition-colors hover:border-[#171412] disabled:opacity-50"
                    >
                      <RotateCcw className="size-3" aria-hidden="true" />
                      {receipt.deliveryStatus === "sent"
                        ? "New brief"
                        : "Edit details"}
                    </button>
                  </div>

                  <dl className="grid grid-cols-1 gap-4 rounded-xl border border-[rgb(23_20_18_/_0.12)] bg-[#f6f4f0] p-4 sm:grid-cols-2">
                    <div>
                      <dt className="font-[family-name:var(--font-ibm-plex-mono)] text-[10px] tracking-[0.1em] text-[#77716e] uppercase">
                        Sender
                      </dt>
                      <dd className="mt-1 text-sm font-medium text-[#171412]">
                        {receipt.name} ({receipt.email})
                      </dd>
                    </div>
                    <div>
                      <dt className="font-[family-name:var(--font-ibm-plex-mono)] text-[10px] tracking-[0.1em] text-[#77716e] uppercase">
                        Focus &amp; Timeline
                      </dt>
                      <dd className="mt-1 text-sm font-medium text-[#171412]">
                        {receipt.scope} · {receipt.timeline}
                      </dd>
                    </div>
                    <div className="sm:col-span-2">
                      <dt className="font-[family-name:var(--font-ibm-plex-mono)] text-[10px] tracking-[0.1em] text-[#77716e] uppercase">
                        Summary
                      </dt>
                      <dd className="mt-1 whitespace-pre-line text-sm leading-relaxed text-[#171412]/90">
                        {receipt.message}
                      </dd>
                    </div>
                  </dl>

                  <div className="flex flex-wrap items-center gap-3">
                    {receipt.deliveryStatus !== "sent" ? (
                      <button
                        type="button"
                        onClick={handleRetrySend}
                        disabled={isSubmitting}
                        className="inline-flex items-center gap-2 rounded-full bg-[#ff4829] px-5 py-2.5 text-sm font-semibold text-[#fbf9f5] transition-colors hover:bg-[#171412] disabled:opacity-60"
                      >
                        {isSubmitting ? (
                          <>
                            <Loader2
                              className="size-4 animate-spin"
                              aria-hidden="true"
                            />
                            <span>Retrying...</span>
                          </>
                        ) : (
                          <>
                            <Send className="size-4" aria-hidden="true" />
                            <span>Retry Send</span>
                          </>
                        )}
                      </button>
                    ) : null}

                    <button
                      type="button"
                      onClick={() => handleCopyBrief(receipt)}
                      className={
                        "inline-flex items-center gap-2 rounded-full px-5 py-2.5 text-sm font-semibold transition-colors " +
                        (receipt.deliveryStatus === "sent"
                          ? "bg-[#171412] text-[#fbf9f5] hover:bg-[#ff4829]"
                          : "border border-[rgb(23_20_18_/_0.18)] bg-[#efe9df] text-[#171412] hover:border-[#ff4829] hover:text-[#ff4829]")
                      }
                    >
                      {copiedBrief ? (
                        <>
                          <Check className="size-4 text-[#ff4829]" aria-hidden="true" />
                          <span>Brief copied</span>
                        </>
                      ) : (
                        <>
                          <Copy className="size-4" aria-hidden="true" />
                          <span>Copy formatted brief</span>
                        </>
                      )}
                    </button>

                    <a
                      href={buildMailtoHref(data.email, receipt)}
                      className="inline-flex items-center gap-2 rounded-full border border-[rgb(23_20_18_/_0.18)] bg-[#efe9df] px-5 py-2.5 text-sm font-semibold text-[#171412] transition-colors hover:border-[#ff4829] hover:text-[#ff4829]"
                    >
                      <Mail className="size-4" aria-hidden="true" />
                      Open in Mail App
                    </a>
                  </div>
                </div>
              ) : (
                <form onSubmit={handleSubmit} noValidate className="relative space-y-6">
                  {/* Anti-spam honeypot field hidden from screen readers and keyboard navigation */}
                  <input
                    type="text"
                    name="_honey"
                    value={honeypot}
                    onChange={(e) => setHoneypot(e.target.value)}
                    tabIndex={-1}
                    autoComplete="off"
                    aria-hidden="true"
                    className="pointer-events-none absolute -left-[9999px] h-0 w-0 opacity-0"
                  />

                  <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[rgb(23_20_18_/_0.12)] pb-4">
                    <span className="font-[family-name:var(--font-figtree)] text-lg font-semibold text-[#171412]">
                      Start a conversation
                    </span>
                    <span className="font-[family-name:var(--font-ibm-plex-mono)] text-[10px] tracking-[0.12em] text-[#77716e] uppercase">
                      Project Brief
                    </span>
                  </div>

                  {/* Scope Selection Pills */}
                  <div>
                    <p className="font-[family-name:var(--font-ibm-plex-mono)] text-[10.5px] tracking-[0.12em] text-[#77716e] uppercase">
                      Focus Area
                    </p>
                    <div
                      className="mt-2.5 flex flex-wrap gap-2"
                      role="group"
                      aria-label="Project scope"
                    >
                      {data.scopes.map((item) => {
                        const active = scope === item;
                        return (
                          <button
                            key={item}
                            type="button"
                            disabled={isSubmitting}
                            aria-pressed={active}
                            onClick={() => setScope(item)}
                            className={
                              "rounded-full border px-3.5 py-1.5 text-xs font-medium transition-colors disabled:opacity-60 " +
                              (active
                                ? "border-[#171412] bg-[#171412] text-[#fbf9f5]"
                                : "border-[rgb(23_20_18_/_0.15)] bg-[#efe9df]/70 text-[#171412] hover:border-[#ff4829] hover:text-[#ff4829]")
                            }
                          >
                            {item}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* Name & Email Inputs */}
                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <div>
                      <label
                        htmlFor={`${formId}-name`}
                        className="block font-[family-name:var(--font-ibm-plex-mono)] text-[10.5px] tracking-[0.12em] text-[#77716e] uppercase"
                      >
                        Your Name
                      </label>
                      <input
                        id={`${formId}-name`}
                        type="text"
                        autoComplete="name"
                        disabled={isSubmitting}
                        placeholder="Your full name"
                        value={name}
                        aria-invalid={!!errors.name}
                        onChange={(e) => {
                          setName(e.target.value);
                          if (errors.name) {
                            setErrors((prev) => ({ ...prev, name: undefined }));
                          }
                          if (submitError) setSubmitError(null);
                        }}
                        className="mt-2 w-full rounded-xl border border-[rgb(23_20_18_/_0.16)] bg-[#f6f4f0] px-4 py-2.5 text-sm text-[#171412] placeholder:text-[#77716e]/70 focus:border-[#ff4829] focus:outline-none disabled:opacity-60"
                      />
                      {errors.name ? (
                        <p className="mt-1.5 text-xs text-[#ff4829]">
                          {errors.name}
                        </p>
                      ) : null}
                    </div>

                    <div>
                      <label
                        htmlFor={`${formId}-email`}
                        className="block font-[family-name:var(--font-ibm-plex-mono)] text-[10.5px] tracking-[0.12em] text-[#77716e] uppercase"
                      >
                        Email Address
                      </label>
                      <input
                        id={`${formId}-email`}
                        type="email"
                        autoComplete="email"
                        disabled={isSubmitting}
                        placeholder="you@company.com"
                        value={email}
                        aria-invalid={!!errors.email}
                        onChange={(e) => {
                          setEmail(e.target.value);
                          if (errors.email) {
                            setErrors((prev) => ({
                              ...prev,
                              email: undefined,
                            }));
                          }
                          if (submitError) setSubmitError(null);
                        }}
                        className="mt-2 w-full rounded-xl border border-[rgb(23_20_18_/_0.16)] bg-[#f6f4f0] px-4 py-2.5 text-sm text-[#171412] placeholder:text-[#77716e]/70 focus:border-[#ff4829] focus:outline-none disabled:opacity-60"
                      />
                      {errors.email ? (
                        <p className="mt-1.5 text-xs text-[#ff4829]">
                          {errors.email}
                        </p>
                      ) : null}
                    </div>
                  </div>

                  {/* Timeline Chips */}
                  <div>
                    <p className="font-[family-name:var(--font-ibm-plex-mono)] text-[10.5px] tracking-[0.12em] text-[#77716e] uppercase">
                      Target Timeline
                    </p>
                    <div
                      className="mt-2.5 flex flex-wrap gap-2"
                      role="group"
                      aria-label="Target timeline"
                    >
                      {data.timelines.map((t) => {
                        const active = timeline === t;
                        return (
                          <button
                            key={t}
                            type="button"
                            disabled={isSubmitting}
                            aria-pressed={active}
                            onClick={() => setTimeline(t)}
                            className={
                              "rounded-full border px-3.5 py-1.5 font-[family-name:var(--font-ibm-plex-mono)] text-[11px] transition-colors disabled:opacity-60 " +
                              (active
                                ? "border-[#ff4829] bg-[#ff4829] text-[#fbf9f5]"
                                : "border-[rgb(23_20_18_/_0.14)] bg-[#f6f4f0] text-[#171412] hover:border-[#171412]")
                            }
                          >
                            {t}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* Message Field */}
                  <div>
                    <label
                      htmlFor={`${formId}-message`}
                      className="block font-[family-name:var(--font-ibm-plex-mono)] text-[10.5px] tracking-[0.12em] text-[#77716e] uppercase"
                    >
                      Project Brief
                    </label>
                    <textarea
                      id={`${formId}-message`}
                      rows={4}
                      disabled={isSubmitting}
                      placeholder="Share your Gen AI or full-stack goals, preferred stack (Next.js, Go, Kafka, LLMs), and timeline..."
                      value={message}
                      aria-invalid={!!errors.message}
                      onChange={(e) => {
                        setMessage(e.target.value);
                        if (errors.message) {
                          setErrors((prev) => ({
                            ...prev,
                            message: undefined,
                          }));
                        }
                        if (submitError) setSubmitError(null);
                      }}
                      className="mt-2 w-full resize-y rounded-xl border border-[rgb(23_20_18_/_0.16)] bg-[#f6f4f0] px-4 py-3 text-sm text-[#171412] placeholder:text-[#77716e]/70 focus:border-[#ff4829] focus:outline-none disabled:opacity-60"
                    />
                    {errors.message ? (
                      <p className="mt-1.5 text-xs text-[#ff4829]">
                        {errors.message}
                      </p>
                    ) : null}
                  </div>

                  {submitError ? (
                    <div
                      role="alert"
                      className="flex items-start gap-2.5 rounded-xl border border-[#ff4829]/30 bg-[#ff4829]/8 px-4 py-3 text-xs text-[#171412]"
                    >
                      <AlertCircle
                        className="mt-0.5 size-4 shrink-0 text-[#ff4829]"
                        aria-hidden="true"
                      />
                      <span>{submitError}</span>
                    </div>
                  ) : null}

                  <div className="flex flex-wrap items-center justify-between gap-4 pt-1">
                    <p className="text-xs text-[#77716e]">
                      Sends your brief straight to {data.email} with a copyable summary.
                    </p>
                    <button
                      type="submit"
                      disabled={isSubmitting}
                      className="inline-flex items-center gap-2 rounded-full bg-[#171412] px-6 py-3 text-sm font-semibold text-[#fbf9f5] transition-colors hover:bg-[#ff4829] disabled:opacity-65"
                    >
                      {isSubmitting ? (
                        <>
                          <Loader2
                            className="size-4 animate-spin"
                            aria-hidden="true"
                          />
                          <span>Sending...</span>
                        </>
                      ) : (
                        <>
                          <Send className="size-4" aria-hidden="true" />
                          <span>Prepare brief</span>
                        </>
                      )}
                    </button>
                  </div>
                </form>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
