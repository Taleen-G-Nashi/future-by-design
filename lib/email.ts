import { Resend } from "resend";

const resend = new Resend(process.env.RESEND_API_KEY);

function escapeHtml(value: string) {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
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
          Official tickets will be sent later by email.
        </p>
      </div>
    `,
  });
}

export async function sendTicketEmail({
  email,
  fullName,
  role,
}: {
  email: string;
  fullName: string;
  role: string;
}) {
  const safeFullName = escapeHtml(fullName);
  const safeEmail = escapeHtml(email);
  const safeRole = escapeHtml(role);

  return resend.emails.send({
    from: "Future By Design <noreply@futurebydesignforum.com>",
    to: email,
    subject: "Your Future By Design ticket is confirmed",
    html: `
      <div style="font-family: Arial, sans-serif; line-height: 1.6;">
        <h2>Your registration is confirmed</h2>
        <p>Hello ${safeFullName},</p>
        <p>Your ticket for <strong>Future By Design</strong> has been confirmed.</p>
        <div style="border:1px solid #D8C7B5; padding:16px; border-radius:16px; margin-top:20px;">
          <p><strong>Name:</strong> ${safeFullName}</p>
          <p><strong>Email:</strong> ${safeEmail}</p>
          <p><strong>Role:</strong> ${safeRole}</p>
          <p><strong>Status:</strong> Confirmed</p>
          <p><strong>Location:</strong> Omar Houri Hall, BAU Debbieh</p>
        </div>
        <p style="margin-top:20px;">Please keep this email with you on the day of the event.</p>
      </div>
    `,
  });
}
