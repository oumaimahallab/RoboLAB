import fs from "fs";
import path from "path";

export interface SendEmailOptions {
  to: string;
  subject: string;
  text: string;
  html?: string;
  replyTo?: string;
  fromName?: string;
  inlineLogoPath?: string;
  inlineLogoCid?: string;
}

export interface SendEmailResult {
  sent: boolean;
  provider?: "resend";
  id?: string;
  error?: string;
}

export function isResendConfigured(): boolean {
  return Boolean(process.env.RESEND_API_KEY?.trim());
}

/**
 * Sends an email via the official Resend REST API (no SMTP password required).
 * Requires RESEND_API_KEY in environment variables.
 * Optional: RESEND_FROM (e.g. "ROBOLAB TECHNOLOGY <noreply@robolab-tech.com>")
 * Defaults to "ROBOLAB TECHNOLOGY <onboarding@resend.dev>" until domain is verified.
 */
export async function sendEmailWithResend(
  options: SendEmailOptions
): Promise<SendEmailResult> {
  const apiKey = process.env.RESEND_API_KEY?.trim();
  if (!apiKey) {
    return { sent: false, error: "RESEND_API_KEY non configurée" };
  }

  const configuredFrom = process.env.RESEND_FROM?.trim();
  const fromAddress = configuredFrom
    ? configuredFrom
    : `${options.fromName || "ROBOLAB TECHNOLOGY"} <onboarding@resend.dev>`;

  const attachments: Array<{
    filename: string;
    content: string;
    content_id?: string;
  }> = [];

  if (options.inlineLogoPath && fs.existsSync(options.inlineLogoPath)) {
    try {
      const contentBase64 = fs.readFileSync(options.inlineLogoPath).toString("base64");
      attachments.push({
        filename: path.basename(options.inlineLogoPath),
        content: contentBase64,
        content_id: options.inlineLogoCid || "robolab-logo",
      });
    } catch (err) {
      console.error("Erreur lecture logo pour Resend:", err);
    }
  }

  const payload: Record<string, unknown> = {
    from: fromAddress,
    to: [options.to],
    subject: options.subject,
    text: options.text,
  };

  if (options.html) {
    payload.html = options.html;
  }
  if (options.replyTo) {
    payload.reply_to = options.replyTo;
  }
  if (attachments.length > 0) {
    payload.attachments = attachments;
  }

  try {
    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify(payload),
      signal: AbortSignal.timeout(12000),
    });

    const data = (await res.json().catch(() => ({}))) as {
      id?: string;
      message?: string;
      name?: string;
    };

    if (!res.ok) {
      console.error("Erreur API Resend:", res.status, data);
      return {
        sent: false,
        provider: "resend",
        error: data?.message || `HTTP ${res.status}`,
      };
    }

    return { sent: true, provider: "resend", id: data?.id };
  } catch (err) {
    const message = err instanceof Error ? err.message : "Erreur réseau Resend";
    console.error("Erreur envoi Resend:", message);
    return { sent: false, provider: "resend", error: message };
  }
}
