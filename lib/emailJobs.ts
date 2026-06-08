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

function getErrorField(error: unknown, field: string) {
  if (typeof error !== "object" || error === null || !(field in error)) {
    return undefined;
  }

  return (error as Record<string, unknown>)[field];
}

function getEmailErrorMessage(error: unknown) {
  const message = getErrorField(error, "message");

  if (typeof message === "string" && message) {
    return message;
  }

  return "Email could not be sent.";
}

function getEmailErrorStatus(error: unknown) {
  const statusCode = getErrorField(error, "statusCode");
  const status = getErrorField(error, "status");

  if (typeof statusCode === "number") return statusCode;
  if (typeof status === "number") return status;

  return null;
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

  console.log("Email job enqueued:", {
    registrationId,
    email,
  });

  return true;
}

export async function processPendingConfirmationEmailJobs({
  siteUrl,
  limit = 4,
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
  let skipped = 0;

  for (const job of (jobs || []) as EmailJobRow[]) {
    const { data: claimedJob, error: claimError } = await supabaseAdmin
      .from("email_jobs")
      .update({
        status: "processing",
        attempts: job.attempts + 1,
      })
      .eq("id", job.id)
      .eq("status", "pending")
      .select("id")
      .maybeSingle();

    if (claimError) {
      console.error("Email job claim error:", claimError);
      failed += 1;
      continue;
    }

    if (!claimedJob) {
      console.log("Email job skipped because it was already claimed:", {
        jobId: job.id,
      });
      skipped += 1;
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
      const status = getEmailErrorStatus(emailError);
      const message = getEmailErrorMessage(emailError);

      if (status === 429) {
        console.error("Resend 429 rate limit:", {
          jobId: job.id,
          email: job.email,
          attempts: job.attempts + 1,
        });
      } else {
        console.error("Resend error:", {
          jobId: job.id,
          email: job.email,
          status,
          message,
        });
      }

      await supabaseAdmin
        .from("email_jobs")
        .update({
          status: nextStatus,
          last_error: message,
        })
        .eq("id", job.id);

      if (nextStatus === "pending") {
        console.log("Email job retry scheduled:", {
          jobId: job.id,
          email: job.email,
          attempts: job.attempts + 1,
        });
      }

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

    console.log("Email job processed:", {
      jobId: job.id,
      email: job.email,
    });

    sent += 1;
  }

  return {
    processed: jobs?.length || 0,
    sent,
    failed,
    skipped,
  };
}
