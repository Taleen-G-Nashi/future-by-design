import { NextResponse } from "next/server";
import { isAdminAuthorized } from "../../../lib/auth/adminAuth";
import { supabaseAdmin } from "../../../lib/db/supabaseAdmin";

export async function POST(request: Request) {
  const isAuthorized = await isAdminAuthorized();

  if (!isAuthorized) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { registrationId, attendance } = await request.json();

  if (!registrationId || typeof attendance !== "boolean") {
    return NextResponse.json(
      { error: "Registration id and attendance status are required." },
      { status: 400 }
    );
  }

  const { data, error } = await supabaseAdmin
    .from("registrations")
    .update({ attendance })
    .eq("id", registrationId)
    .select("id")
    .maybeSingle();

  if (error || !data) {
    console.error("Admin attendance update error:", error);

    return NextResponse.json(
      { error: error?.message || "Registration not found." },
      { status: error ? 500 : 404 }
    );
  }

  return NextResponse.json({
    success: true,
    message: attendance
      ? "Attendee marked as attended."
      : "Attendee marked as not attended.",
  });
}
