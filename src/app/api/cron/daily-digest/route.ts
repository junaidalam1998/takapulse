import { isCronAuthorized } from "@/lib/alerts/auth";
import { runDailyDigest } from "@/lib/digest/run";

export async function POST(request: Request) {
  if (!isCronAuthorized(request)) {
    return Response.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const summary = await runDailyDigest();
    return Response.json({ ok: true, ...summary });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Daily digest failed";
    return Response.json({ error: message }, { status: 500 });
  }
}
