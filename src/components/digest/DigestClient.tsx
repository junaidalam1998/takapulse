"use client";

import { useEffect, useMemo, useState } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { DigestReport } from "@/components/digest/DigestReport";
import { Label } from "@/components/ui/label";
import { dhakaDateIso } from "@/lib/dse-hours";
import { mapDailyReport, parseDigestSummary } from "@/lib/digest/map";
import { createClient } from "@/lib/supabase/client";
import type { DailyReportRow } from "@/types/database";

export function DigestClient() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const requestedDate = searchParams.get("date");
  const [reports, setReports] = useState<DailyReportRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [today, setToday] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;

    async function load() {
      setLoading(true);
      setError(null);
      const supabase = createClient();
      const { data, error: queryError } = await supabase
        .from("daily_reports")
        .select("*")
        .order("report_date", { ascending: false })
        .limit(60);

      if (cancelled) {
        return;
      }
      setToday(dhakaDateIso(new Date()));
      if (queryError) {
        setError(queryError.message);
        setReports([]);
      } else {
        setReports((data ?? []).map((row) => mapDailyReport(row as Record<string, unknown>)));
      }
      setLoading(false);
    }

    void load();
    return () => {
      cancelled = true;
    };
  }, []);

  const selected = useMemo(() => {
    if (reports.length === 0) {
      return null;
    }
    if (requestedDate) {
      return reports.find((report) => report.report_date === requestedDate) ?? reports[0];
    }
    if (today) {
      return reports.find((report) => report.report_date === today) ?? reports[0];
    }
    return reports[0];
  }, [reports, requestedDate, today]);

  const fallback =
    Boolean(selected && today && selected.report_date !== today) ||
    Boolean(requestedDate && selected && requestedDate !== selected.report_date);

  function onDateChange(value: string): void {
    router.replace(`${pathname}?date=${value}`, { scroll: false });
  }

  if (loading) {
    return (
      <div className="rounded-xl border border-slate-200 bg-white p-5 text-sm text-slate-500 shadow-sm">
        Loading the daily digest…
      </div>
    );
  }

  if (error) {
    return (
      <div className="rounded-xl border border-rose-200 bg-rose-50 p-5 text-sm text-rose-700">
        Unable to load the digest. {error}
      </div>
    );
  }

  if (!selected) {
    return (
      <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
        <h1 className="text-2xl font-semibold text-slate-900">Daily market digest</h1>
        <p className="mt-2 text-sm text-slate-500">
          No digest is stored yet. The 3:00 PM BST summary appears after the next trading session.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
        <h1 className="text-2xl font-semibold text-slate-900">Daily market digest</h1>
        <p className="mt-1 text-sm text-slate-500">
          Post-market DSEX close, turnover, movers, and circuit-breaker hits.
        </p>
        {fallback ? (
          <p className="mt-3 rounded-lg bg-amber-50 px-3 py-2 text-sm text-amber-700">
            Showing the latest available trading day ({selected.report_date}).
          </p>
        ) : null}
        <div className="mt-4 max-w-xs space-y-1.5">
          <Label htmlFor="digest-date">Report date</Label>
          <select
            id="digest-date"
            className="h-8 w-full rounded-lg border border-slate-200 bg-white px-2.5 text-sm text-slate-900"
            value={selected.report_date}
            onChange={(event) => onDateChange(event.target.value)}
          >
            {reports.map((report) => (
              <option key={report.report_date} value={report.report_date}>
                {report.report_date}
              </option>
            ))}
          </select>
        </div>
      </div>
      <DigestReport report={selected} summary={parseDigestSummary(selected.summary_json)} />
    </div>
  );
}
