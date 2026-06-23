import { Resend } from "resend";
import { createTicketImage } from "../ticket/ticketImage";

const resend = new Resend(process.env.RESEND_API_KEY);

function getErrorField(error: unknown, field: string) {
  if (typeof error !== "object" || error === null || !(field in error)) {
    return undefined;
  }

  return (error as Record<string, unknown>)[field];
}

export function getEmailErrorMessage(error: unknown) {
  const message = getErrorField(error, "message");

  if (typeof message === "string" && message) {
    return message;
  }

  return "Email could not be sent.";
}

export function getEmailErrorStatus(error: unknown) {
  const statusCode = getErrorField(error, "statusCode");
  const status = getErrorField(error, "status");

  if (typeof statusCode === "number") return statusCode;
  if (typeof status === "number") return status;

  return null;
}

function escapeHtml(value: string) {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

export function buildConfirmUrl({
  siteUrl,
  token,
  email,
}: {
  siteUrl: string;
  token: string;
  email: string;
}) {
  return `${siteUrl}/confirm?token=${encodeURIComponent(
    token
  )}&email=${encodeURIComponent(email)}`;
}

export async function sendConfirmationEmail({
  email,
  fullName,
  confirmUrl,
}: {
  email: string;
  fullName: string;
  confirmUrl: string;
}) {
  const safeFullName = escapeHtml(fullName || "there");

  return resend.emails.send({
    from: "Future By Design <noreply@futurebydesignforum.com>",
    to: email,
    subject: "Confirm your Future By Design registration",
    html: `
      <div style="font-family: Arial, sans-serif; line-height: 1.6;">
        <h2>Confirm your registration</h2>
        <p>Hello ${safeFullName},</p>
        <p>
          Thank you for registering for Future By Design.
          Please confirm your registration by opening the link below.
        </p>
        <a href="${escapeHtml(confirmUrl)}" style="display:inline-block;padding:12px 20px;background:#B8860B;color:#FFF9F0;text-decoration:none;border-radius:24px;">
          Open Confirmation Page
        </a>
        <p style="margin-top:16px;color:#666;font-size:13px;">
          On the confirmation page, you will need to click the confirmation button to complete your registration.
        </p>
        <p style="margin-top:16px;color:#666;font-size:13px;">
          If you do not see this email in your inbox, please check your junk or spam folder.
        </p>
        <p style="margin-top:16px;color:#666;font-size:13px;">
          Official tickets will be sent later by email. If you do not see your ticket when it is sent, please check your junk or spam folder.
        </p>
      </div>
    `,
  });
}

export async function sendTicketEmail({
  email,
  fullName,
}: {
  email: string;
  fullName: string;
  role?: string;
}) {
  const safeFullName = escapeHtml(fullName);
  const ticketImage = await createTicketImage(fullName);

  return resend.emails.send({
    from: "Future By Design <noreply@futurebydesignforum.com>",
    to: email,
    subject: "Your Future by Design ticket",
    attachments: [
      {
        filename: `future-by-design-ticket-${fullName
          .toLowerCase()
          .replace(/[^a-z0-9]+/g, "-")
          .replace(/(^-|-$)/g, "") || "guest"}.png`,
        content: ticketImage,
        contentType: "image/png",
        contentId: "future-by-design-ticket",
      },
    ],
    html: `
      <div style="font-family: Arial, sans-serif; line-height: 1.6; color: #1f2933;">
        <p>Dear ${safeFullName},</p>

        <p>
          We are pleased to share your ticket for
          <strong>Future by Design: Her Vision, Our Future.</strong>
        </p>

        <p>
          &#128197; <strong>Date:</strong> June 24, 2026<br>
          &#128205; <strong>Location:</strong> Jamal Abdul Nasser Hall, Beirut Campus, BAU<br>
          &#128336; <strong>Arrival &amp; Registration:</strong> 9:00 &ndash; 10:00 AM<br>
          &#127908; <strong>Program Starts:</strong> 10:00 AM Sharp
        </p>

        <p>
          Kindly arrive early to allow time for registration, seating, and to
          enjoy the art exhibition before the program begins.
        </p>

        <p>
          We are excited to welcome you and hope you benefit from the wonderful
          talks and inspiring conversations prepared for this forum.
        </p>

        <p>
          P.S. If you would like to bring any guests, please ensure they
          register.
        </p>

        <p>See you soon!</p>

        <p>
          Best regards,<br>
          Future by Design Team
        </p>

        <p style="margin-top: 24px;">
          <img
            src="cid:future-by-design-ticket"
            alt="Future by Design ticket for ${safeFullName}"
            style="display: block; max-width: 100%; height: auto; border: 0;"
          >
        </p>
      </div>
    `,
  });
}
