import { isCronAuthorized } from "@/lib/alerts/auth";
import { evaluateActiveAlerts } from "@/lib/alerts/evaluate";

export async function POST(request: Request) {
  if (!isCronAuthorized(request)) {
    return Response.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const summary = await evaluateActiveAlerts();
    return Response.json({ ok: true, ...summary });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Alert evaluation failed";
    return Response.json({ error: message }, { status: 500 });
  }
}
