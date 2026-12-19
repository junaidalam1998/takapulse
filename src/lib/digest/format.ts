import { formatBdt, formatIndex, formatLtp, formatSigned } from "@/lib/formatters";
import type { DailyReportRow } from "@/types/database";
import type { DigestMover, DigestSummary } from "@/types/dse";

function escapeHtml(value: string): string {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

function moverLines(rows: readonly DigestMover[]): string {
  if (rows.length === 0) {
    return "None";
  }
  return rows
    .map(
      (row) =>
        `${row.ticker} ${formatSigned(row.changePercent)}% · ${formatLtp(row.ltp)}`,
    )
    .join("\n");
}

export function digestTelegramText(report: DailyReportRow, summary: DigestSummary): string {
  const circuits =
    summary.circuitHits.length === 0
      ? "None"
      : summary.circuitHits
          .slice(0, 12)
          .map((hit) => `${hit.ticker} ${hit.side} ${formatLtp(hit.ltp)}`)
          .join("\n");
  const extra =
    summary.circuitHits.length > 12 ? `\n+${summary.circuitHits.length - 12} more` : "";

  return [
    `TakaPulse daily digest · ${report.report_date}`,
    `DSEX ${formatIndex(report.dsex_index)} (${formatSigned(report.dsex_change)} pts)`,
    `Turnover ${formatBdt(report.total_turnover_cr, { decimals: 2 })} Cr`,
    `Advanced ${summary.issuesAdvanced} · Declined ${summary.issuesDeclined} · Unchanged ${summary.issuesUnchanged}`,
    "",
    "Top gainers",
    moverLines(summary.gainers),
    "",
    "Top losers",
    moverLines(summary.losers),
    "",
    "Circuit-breaker hits",
    `${circuits}${extra}`,
  ].join("\n");
}

function moverRows(rows: readonly DigestMover[], tone: "gain" | "loss"): string {
  if (rows.length === 0) {
    return `<tr><td colspan="3" style="padding:8px 0;color:#64748b;">None</td></tr>`;
  }
  const color = tone === "gain" ? "#059669" : "#e11d48";
  return rows
    .map(
      (row) => `<tr>
        <td style="padding:8px 0;border-bottom:1px solid #e2e8f0;font-weight:600;">${escapeHtml(row.ticker)}</td>
        <td style="padding:8px 0;border-bottom:1px solid #e2e8f0;text-align:right;font-variant-numeric:tabular-nums;">${escapeHtml(formatLtp(row.ltp))}</td>
        <td style="padding:8px 0;border-bottom:1px solid #e2e8f0;text-align:right;color:${color};font-variant-numeric:tabular-nums;">${escapeHtml(formatSigned(row.changePercent))}%</td>
      </tr>`,
    )
    .join("");
}

export function digestEmailHtml(
  report: DailyReportRow,
  summary: DigestSummary,
  digestUrl: string,
): string {
  const circuits =
    summary.circuitHits.length === 0
      ? `<p style="margin:0;color:#64748b;">No circuit-breaker hits in this session.</p>`
      : `<table style="width:100%;border-collapse:collapse;font-size:14px;">${summary.circuitHits
          .map(
            (hit) => `<tr>
              <td style="padding:8px 0;border-bottom:1px solid #e2e8f0;font-weight:600;">${escapeHtml(hit.ticker)}</td>
              <td style="padding:8px 0;border-bottom:1px solid #e2e8f0;">${hit.side === "upper" ? "Upper" : "Lower"}</td>
              <td style="padding:8px 0;border-bottom:1px solid #e2e8f0;text-align:right;font-variant-numeric:tabular-nums;">${escapeHtml(formatLtp(hit.ltp))}</td>
            </tr>`,
          )
          .join("")}</table>`;

  return `<!DOCTYPE html>
<html>
  <body style="margin:0;padding:16px;background:#f8fafc;font-family:Arial,sans-serif;color:#0f172a;">
    <div style="max-width:560px;margin:0 auto;background:#ffffff;border:1px solid #e2e8f0;border-radius:12px;padding:20px;">
      <p style="margin:0 0 4px;color:#059669;font-size:13px;font-weight:600;">TakaPulse daily digest</p>
      <h1 style="margin:0 0 16px;font-size:22px;">DSE close · ${escapeHtml(report.report_date)}</h1>
      <p style="margin:0 0 8px;font-size:16px;">DSEX <strong style="font-variant-numeric:tabular-nums;">${escapeHtml(formatIndex(report.dsex_index))}</strong> (${escapeHtml(formatSigned(report.dsex_change))} pts)</p>
      <p style="margin:0 0 16px;color:#64748b;">Turnover ${escapeHtml(formatBdt(report.total_turnover_cr, { decimals: 2 }))} Cr · Advanced ${summary.issuesAdvanced} · Declined ${summary.issuesDeclined}</p>
      <h2 style="margin:20px 0 8px;font-size:16px;">Top 5 gainers</h2>
      <table style="width:100%;border-collapse:collapse;font-size:14px;">${moverRows(summary.gainers, "gain")}</table>
      <h2 style="margin:20px 0 8px;font-size:16px;">Top 5 losers</h2>
      <table style="width:100%;border-collapse:collapse;font-size:14px;">${moverRows(summary.losers, "loss")}</table>
      <h2 style="margin:20px 0 8px;font-size:16px;">Circuit-breaker radar</h2>
      ${circuits}
      <p style="margin:20px 0 0;"><a href="${escapeHtml(digestUrl)}" style="color:#059669;">Open the 1-page report</a></p>
    </div>
  </body>
</html>`;
}
