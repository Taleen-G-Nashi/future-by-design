import { NextResponse } from "next/server";
import { processPendingConfirmationEmailJobs } from "../../../lib/email/emailJobs";

export const dynamic = "force-dynamic";

function isAuthorized(request: Request) {
  const secret = process.env.CRON_SECRET || process.env.EMAIL_JOBS_SECRET;

  if (!secret) {
    return process.env.NODE_ENV !== "production";
  }

  const authHeader = request.headers.get("authorization");
  return authHeader === `Bearer ${secret}`;
}

export async function GET(request: Request) {
  if (!isAuthorized(request)) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const siteUrl =
    process.env.NEXT_PUBLIC_SITE_URL || new URL(request.url).origin;

  const result = await processPendingConfirmationEmailJobs({
    siteUrl,
    limit: 4,
  });

  return NextResponse.json({
    success: true,
    ...result,
  });
}

export async function POST(request: Request) {
  return GET(request);
}
