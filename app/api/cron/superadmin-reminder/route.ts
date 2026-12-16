import { NextResponse } from "next/server";
import { sendSuperAdminReminderEmail } from "@/lib/email";

export const dynamic = "force-dynamic";

// This route is called by Vercel Cron on the 17th and 25th of every month at 6:10 PM IST (12:40 PM UTC).
export async function GET(request: Request) {
  // ── Security: verify this is a legitimate Vercel cron call or authorized key ──
  const authHeader = request.headers.get("authorization");
  const userAgent = request.headers.get("user-agent") ?? "";
  const isVercelCron = userAgent.includes("vercel-cron");
  const url = new URL(request.url);
  const keyParam = url.searchParams.get("key");

  const isAuthorized =
    !process.env.CRON_SECRET ||
    authHeader === `Bearer ${process.env.CRON_SECRET}` ||
    (keyParam && keyParam === process.env.CRON_SECRET) ||
    isVercelCron;

  if (!isAuthorized) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  // ── Domain lock: only send reminder emails from the primary production webapp ──
  const allowedHost = (process.env.ALLOWED_CRON_HOST ?? "messportal.vercel.app")
    .trim()
    .toLowerCase();
  const requestHost = (
    request.headers.get("x-forwarded-host") ||
    request.headers.get("host") ||
    url.host
  )
    .split(",")[0]
    .trim()
    .toLowerCase();

  const isNonProductionVercel =
    Boolean(process.env.VERCEL_ENV) && process.env.VERCEL_ENV !== "production";

  if (isNonProductionVercel || requestHost !== allowedHost) {
    return NextResponse.json({
      ok: true,
      sent: false,
      skipped: true,
      reason: `SuperAdmin reminder cron only runs on ${allowedHost} (got ${requestHost})`,
    });
  }

  try {
    const result = await sendSuperAdminReminderEmail();

    return NextResponse.json({
      ok: true,
      sent: true,
      sentCount: result.sentCount,
      failedCount: result.failedCount,
    });
  } catch (err: any) {
    console.error("[cron/superadmin-reminder] Error:", err);
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
