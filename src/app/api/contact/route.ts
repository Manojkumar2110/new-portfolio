import { NextResponse } from "next/server";
import nodemailer from "nodemailer";
import { section7Data } from "@/data/section7";

interface ContactRequestPayload {
  name?: unknown;
  email?: unknown;
  scope?: unknown;
  timeline?: unknown;
  message?: unknown;
  refId?: unknown;
  _honey?: unknown;
}

interface SanitizedContactBrief {
  name: string;
  email: string;
  scope: string;
  timeline: string;
  message: string;
  refId: string;
}

const RATE_WINDOW_MS = 10 * 60 * 1000;
const RATE_MAX_REQUESTS = 6;
const ipSubmissionLog = new Map<string, number[]>();

function isValidEmail(value: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
}

function cleanText(value: unknown, maxLength: number): string {
  if (typeof value !== "string") return "";
  return value.trim().slice(0, maxLength);
}

function sanitizeHeaderValue(value: string): string {
  return value.replace(/[\r\n"]+/g, " ").trim();
}

function escapeHtml(value: string): string {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

function extractClientIp(request: Request): string {
  const forwarded = request.headers.get("x-forwarded-for");
  if (forwarded) {
    const first = forwarded.split(",")[0]?.trim();
    if (first) return first;
  }
  return request.headers.get("x-real-ip")?.trim() || "local";
}

function isRateLimited(ip: string): boolean {
  const now = Date.now();
  const recent = (ipSubmissionLog.get(ip) ?? []).filter(
    (timestamp) => now - timestamp < RATE_WINDOW_MS
  );

  if (recent.length >= RATE_MAX_REQUESTS) {
    ipSubmissionLog.set(ip, recent);
    return true;
  }

  recent.push(now);
  ipSubmissionLog.set(ip, recent);

  if (ipSubmissionLog.size > 250) {
    for (const [key, timestamps] of ipSubmissionLog.entries()) {
      if (timestamps.every((ts) => now - ts >= RATE_WINDOW_MS)) {
        ipSubmissionLog.delete(key);
      }
    }
  }

  return false;
}

function buildPlainTextBody(brief: SanitizedContactBrief): string {
  return [
    `New portfolio project inquiry (${brief.refId})`,
    "",
    `Name: ${brief.name}`,
    `Email: ${brief.email}`,
    `Focus Area: ${brief.scope}`,
    `Target Timeline: ${brief.timeline}`,
    "",
    "Project Brief:",
    brief.message,
  ].join("\n");
}

function buildHtmlBody(brief: SanitizedContactBrief): string {
  return `
    <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif; color: #171412; background: #f6f4f0; padding: 24px;">
      <div style="max-width: 600px; margin: 0 auto; background: #fbf9f5; border: 1px solid #e2ddd5; border-radius: 14px; padding: 24px;">
        <p style="margin: 0 0 8px; font-size: 12px; letter-spacing: 0.12em; text-transform: uppercase; color: #ff4829;">
          Portfolio Inquiry &middot; ${escapeHtml(brief.refId)}
        </p>
        <h2 style="margin: 0 0 18px; font-size: 20px; color: #171412;">
          ${escapeHtml(brief.scope)} Brief from ${escapeHtml(brief.name)}
        </h2>
        <table style="width: 100%; border-collapse: collapse; margin-bottom: 18px; font-size: 14px;">
          <tr>
            <td style="padding: 8px 0; color: #77716e; width: 130px;">Name</td>
            <td style="padding: 8px 0; font-weight: 600;">${escapeHtml(brief.name)}</td>
          </tr>
          <tr>
            <td style="padding: 8px 0; color: #77716e;">Reply-To</td>
            <td style="padding: 8px 0; font-weight: 600;">${escapeHtml(brief.email)}</td>
          </tr>
          <tr>
            <td style="padding: 8px 0; color: #77716e;">Focus Area</td>
            <td style="padding: 8px 0;">${escapeHtml(brief.scope)}</td>
          </tr>
          <tr>
            <td style="padding: 8px 0; color: #77716e;">Timeline</td>
            <td style="padding: 8px 0;">${escapeHtml(brief.timeline)}</td>
          </tr>
        </table>
        <div style="background: #f6f4f0; border: 1px solid #e2ddd5; border-radius: 10px; padding: 14px; font-size: 14px; line-height: 1.6; white-space: pre-wrap;">${escapeHtml(brief.message)}</div>
      </div>
    </div>
  `.trim();
}

async function sendViaGmailSmtp(
  gmailUser: string,
  gmailAppPassword: string,
  recipientEmail: string,
  brief: SanitizedContactBrief
): Promise<{ ok: true; messageId: string } | { ok: false; error: string }> {
  const transporter = nodemailer.createTransport({
    host: "smtp.gmail.com",
    port: 465,
    secure: true,
    connectionTimeout: 10_000,
    greetingTimeout: 10_000,
    socketTimeout: 15_000,
    auth: {
      user: gmailUser,
      pass: gmailAppPassword.replace(/\s+/g, ""),
    },
  });

  try {
    const safeName = sanitizeHeaderValue(brief.name);
    const safeScope = sanitizeHeaderValue(brief.scope);
    const safeRef = sanitizeHeaderValue(brief.refId);
    const safeSenderEmail = sanitizeHeaderValue(brief.email);

    const info = await transporter.sendMail({
      from: `"Portfolio · ${safeName}" <${gmailUser}>`,
      to: recipientEmail,
      replyTo: `"${safeName}" <${safeSenderEmail}>`,
      subject: `[${safeScope}] Project brief from ${safeName} (${safeRef})`,
      text: buildPlainTextBody(brief),
      html: buildHtmlBody(brief),
    });

    return { ok: true, messageId: info.messageId };
  } catch (err) {
    const message =
      err instanceof Error && err.message
        ? err.message
        : "Gmail SMTP rejected the message.";
    return { ok: false, error: message };
  } finally {
    transporter.close();
  }
}

async function sendViaResend(
  apiKey: string,
  recipientEmail: string,
  brief: SanitizedContactBrief
): Promise<{ ok: true } | { ok: false; error: string }> {
  const fromEmail =
    process.env.RESEND_FROM_EMAIL?.trim() ||
    "Manojkumar Portfolio <onboarding@resend.dev>";

  const response = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${apiKey}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      from: fromEmail,
      to: [recipientEmail],
      reply_to: [brief.email],
      subject: `[${sanitizeHeaderValue(brief.scope)}] Project brief from ${sanitizeHeaderValue(brief.name)} (${sanitizeHeaderValue(brief.refId)})`,
      text: buildPlainTextBody(brief),
      html: buildHtmlBody(brief),
    }),
    signal: AbortSignal.timeout(10_000),
  });

  if (!response.ok) {
    let providerMessage = `Email provider returned HTTP ${response.status}.`;
    try {
      const errorData = (await response.json()) as { message?: string };
      if (typeof errorData.message === "string" && errorData.message.trim()) {
        providerMessage = errorData.message.trim();
      }
    } catch {
      // Preserve HTTP status message if provider returned non-JSON body.
    }
    return { ok: false, error: providerMessage };
  }

  return { ok: true };
}

export async function POST(request: Request) {
  let rawPayload: ContactRequestPayload;
  try {
    rawPayload = (await request.json()) as ContactRequestPayload;
  } catch {
    return NextResponse.json(
      { ok: false, error: "Invalid request payload." },
      { status: 400 }
    );
  }

  const honeypot = cleanText(rawPayload._honey, 120);
  const refId = cleanText(rawPayload.refId, 24) || "MK-01";

  if (honeypot.length > 0) {
    return NextResponse.json({
      ok: true,
      delivered: true,
      transport: "honeypot",
      refId,
    });
  }

  const ip = extractClientIp(request);
  if (isRateLimited(ip)) {
    return NextResponse.json(
      {
        ok: false,
        error: "Too many submissions in a short time. Please wait a few minutes and try again.",
      },
      { status: 429 }
    );
  }

  const brief: SanitizedContactBrief = {
    name: cleanText(rawPayload.name, 120),
    email: cleanText(rawPayload.email, 180),
    scope:
      cleanText(rawPayload.scope, 80) ||
      section7Data.scopes[0] ||
      "Gen AI / LLM App",
    timeline:
      cleanText(rawPayload.timeline, 60) ||
      section7Data.timelines[0] ||
      "Immediate",
    message: cleanText(rawPayload.message, 4000),
    refId,
  };

  if (brief.name.length < 2) {
    return NextResponse.json(
      { ok: false, error: "Please enter your name (at least 2 characters)." },
      { status: 400 }
    );
  }

  if (!isValidEmail(brief.email)) {
    return NextResponse.json(
      { ok: false, error: "Please enter a valid email address." },
      { status: 400 }
    );
  }

  if (brief.message.length < 10) {
    return NextResponse.json(
      { ok: false, error: "Please share a short brief (at least 10 characters)." },
      { status: 400 }
    );
  }

  const recipientEmail =
    process.env.CONTACT_TO_EMAIL?.trim() || section7Data.email;

  const gmailUser = process.env.GMAIL_USER?.trim();
  const gmailAppPassword = process.env.GMAIL_APP_PASSWORD?.trim();

  if (gmailUser && gmailAppPassword) {
    const smtpResult = await sendViaGmailSmtp(
      gmailUser,
      gmailAppPassword,
      recipientEmail,
      brief
    );

    if (!smtpResult.ok) {
      console.error("Gmail SMTP dispatch failed:", smtpResult.error);
      return NextResponse.json(
        {
          ok: false,
          error:
            "Gmail SMTP failed to send the email. Verify App Password credentials or try your mail app.",
        },
        { status: 502 }
      );
    }

    return NextResponse.json({
      ok: true,
      delivered: true,
      transport: "smtp",
      refId: brief.refId,
    });
  }

  const resendApiKey = process.env.RESEND_API_KEY?.trim();

  if (resendApiKey) {
    try {
      const result = await sendViaResend(resendApiKey, recipientEmail, brief);
      if (!result.ok) {
        return NextResponse.json(
          { ok: false, error: result.error },
          { status: 502 }
        );
      }

      return NextResponse.json({
        ok: true,
        delivered: true,
        transport: "resend",
        refId: brief.refId,
      });
    } catch {
      return NextResponse.json(
        {
          ok: false,
          error:
            "Could not reach the mail service right now. Please try again or use your mail client.",
        },
        { status: 502 }
      );
    }
  }

  return NextResponse.json({
    ok: true,
    delivered: false,
    transport: "client-formsubmit",
    endpoint: `https://formsubmit.co/ajax/${recipientEmail}`,
    refId: brief.refId,
  });
}
