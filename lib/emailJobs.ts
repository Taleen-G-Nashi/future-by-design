import { sendConfirmationEmail } from "./email";
import { supabaseAdmin } from "./supabaseAdmin";

type ConfirmationEmailJob = {
  registrationId: string;
  email: string;
  fullName: string;
  confirmationToken: string;
};

type EmailJobRow = {
  id: string;
  type: string;
  registration_id: string | null;
  email: string;
  full_name: string;
  confirmation_token: string | null;
  attempts: number;
};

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

export async function enqueueConfirmationEmailJob({
  registrationId,
  email,
  fullName,
  confirmationToken,
}: ConfirmationEmailJob) {
  const { error } = await supabaseAdmin.from("email_jobs").insert({
    type: "confirmation",
    registration_id: registrationId,
    email,
    full_name: fullName,
    confirmation_token: confirmationToken,
  });

  if (error) {
    console.error("Email job enqueue error:", error);
    return false;
  }

  return true;
}

export async function processPendingConfirmationEmailJobs({
  siteUrl,
  limit = 10,
}: {
  siteUrl: string;
  limit?: number;
}) {
  const { data: jobs, error: fetchError } = await supabaseAdmin
    .from("email_jobs")
    .select("*")
    .eq("type", "confirmation")
    .eq("status", "pending")
    .lt("attempts", 5)
    .order("created_at", { ascending: true })
    .limit(limit);

  if (fetchError) {
    console.error("Email job fetch error:", fetchError);
    return { processed: 0, sent: 0, failed: 0 };
  }

  let sent = 0;
  let failed = 0;

  for (const job of (jobs || []) as EmailJobRow[]) {
    const { error: claimError } = await supabaseAdmin
      .from("email_jobs")
      .update({
        status: "processing",
        attempts: job.attempts + 1,
      })
      .eq("id", job.id)
      .eq("status", "pending");

    if (claimError) {
      console.error("Email job claim error:", claimError);
      failed += 1;
      continue;
    }

    if (!job.confirmation_token) {
      await supabaseAdmin
        .from("email_jobs")
        .update({
          status: "failed",
          last_error: "Missing confirmation token.",
        })
        .eq("id", job.id);

      failed += 1;
      continue;
    }

    const confirmUrl = buildConfirmUrl({
      siteUrl,
      token: job.confirmation_token,
      email: job.email,
    });

    const { error: emailError } = await sendConfirmationEmail({
      email: job.email,
      fullName: job.full_name,
      confirmUrl,
    });

    if (emailError) {
      const nextStatus = job.attempts + 1 >= 5 ? "failed" : "pending";

      await supabaseAdmin
        .from("email_jobs")
        .update({
          status: nextStatus,
          last_error: emailError.message || "Email could not be sent.",
        })
        .eq("id", job.id);

      failed += 1;
      continue;
    }

    await supabaseAdmin
      .from("email_jobs")
      .update({
        status: "sent",
        sent_at: new Date().toISOString(),
        last_error: null,
      })
      .eq("id", job.id);

    sent += 1;
  }

  return {
    processed: jobs?.length || 0,
    sent,
    failed,
  };
}
