import { NextResponse } from "next/server";
import { isAdminAuthorized } from "../../../lib/auth/adminAuth";
import { supabaseAdmin } from "../../../lib/db/supabaseAdmin";
import { sendTicketEmail } from "../../../lib/email/email";

export async function POST(request: Request) {
  const isAuthorized = await isAdminAuthorized();

  if (!isAuthorized) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { registrationId } = await request.json();

  const { data: registration, error: fetchError } = await supabaseAdmin
    .from("registrations")
    .select("*")
    .eq("id", registrationId)
    .single();

  if (fetchError || !registration) {
    return NextResponse.json(
      { error: "Registration not found." },
      { status: 404 }
    );
  }

  if (registration.status !== "confirmed") {
    return NextResponse.json(
      { error: "Only confirmed registrations can receive tickets." },
      { status: 400 }
    );
  }

  const { error: ticketError } = await sendTicketEmail({
    email: registration.email,
    fullName: registration.full_name,
    role: registration.role,
  });

  if (ticketError) {
    console.error("Ticket resend error:", ticketError);

    return NextResponse.json(
      {
        error: ticketError.message || "Ticket email could not be sent.",
      },
      { status: 500 }
    );
  }

  const { error: updateError } = await supabaseAdmin
    .from("registrations")
    .update({ ticket_sent: true })
    .eq("id", registrationId);

  if (updateError) {
    console.error("Ticket sent update error:", updateError);

    return NextResponse.json(
      { error: "Ticket was sent, but the registration could not be updated." },
      { status: 500 }
    );
  }

  return NextResponse.json({
    success: true,
    message:
      "Ticket email sent successfully. If the attendee does not see it, they should check their junk or spam folder.",
  });
}
