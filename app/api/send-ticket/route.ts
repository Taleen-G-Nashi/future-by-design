import { NextResponse } from "next/server";
import { isAdminAuthorized } from "../../../lib/auth/adminAuth";
import { sendTicketEmail } from "../../../lib/email/email";

export async function POST(request: Request) {
  const isAuthorized = await isAdminAuthorized();

  if (!isAuthorized) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { email, fullName, role } = await request.json();

  const normalizedEmail =
    typeof email === "string" ? email.trim().toLowerCase() : "";
  const normalizedFullName =
    typeof fullName === "string" ? fullName.trim() : "";
  const normalizedRole = typeof role === "string" ? role.trim() : "";

  if (!normalizedEmail || !normalizedFullName || !normalizedRole) {
    return NextResponse.json(
      { error: "Email, full name, and role are required." },
      { status: 400 }
    );
  }

  const { error } = await sendTicketEmail({
    email: normalizedEmail,
    fullName: normalizedFullName,
    role: normalizedRole,
  });

  if (error) {
    console.error("Ticket email error:", error);
    return NextResponse.json({ error }, { status: 500 });
  }

  return NextResponse.json({
    success: true,
    message:
      "Ticket email sent successfully. If the attendee does not see it, they should check their junk or spam folder.",
  });
}
