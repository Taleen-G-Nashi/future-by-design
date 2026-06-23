import { NextResponse } from "next/server";
import { isAdminAuthorized } from "../../../lib/auth/adminAuth";
import { supabaseAdmin } from "../../../lib/db/supabaseAdmin";
import { sendTicketEmail } from "../../../lib/email/email";

export async function POST() {
  const isAuthorized = await isAdminAuthorized();

  if (!isAuthorized) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { data: registrations, error: fetchError } = await supabaseAdmin
    .from("registrations")
    .select("id, email, full_name, role")
    .eq("status", "confirmed")
    .eq("ticket_sent", false)
    .order("created_at", { ascending: true });

  if (fetchError) {
    console.error("Unsent ticket fetch error:", fetchError);

    return NextResponse.json(
      { error: fetchError.message || "Could not fetch unsent tickets." },
      { status: 500 }
    );
  }

  const unsentRegistrations = registrations || [];
  const failures: { id: string; email: string; error: string }[] = [];
  let sentCount = 0;

  for (const registration of unsentRegistrations) {
    const { error: ticketError } = await sendTicketEmail({
      email: registration.email,
      fullName: registration.full_name,
      role: registration.role,
    });

    if (ticketError) {
      const message =
        ticketError.message || "Ticket email could not be sent.";

      console.error("Bulk ticket send error:", {
        registrationId: registration.id,
        email: registration.email,
        error: ticketError,
      });

      failures.push({
        id: registration.id,
        email: registration.email,
        error: message,
      });

      continue;
    }

    const { error: updateError } = await supabaseAdmin
      .from("registrations")
      .update({ ticket_sent: true })
      .eq("id", registration.id);

    if (updateError) {
      console.error("Bulk ticket update error:", {
        registrationId: registration.id,
        email: registration.email,
        error: updateError,
      });

      failures.push({
        id: registration.id,
        email: registration.email,
        error:
          updateError.message ||
          "Ticket was sent, but registration could not be updated.",
      });

      continue;
    }

    sentCount += 1;
  }

  const total = unsentRegistrations.length;

  return NextResponse.json({
    success: failures.length === 0,
    total,
    sentCount,
    failedCount: failures.length,
    failures,
    message:
      failures.length === 0
        ? `Sent ${sentCount} ticket email${sentCount === 1 ? "" : "s"}.`
        : `Sent ${sentCount} of ${total} ticket emails. ${failures.length} failed.`,
  });
}
