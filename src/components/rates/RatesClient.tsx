"use client";

import { useEffect, useState } from "react";
import { BankRateTable } from "@/components/rates/BankRateTable";
import { LiveStockTable, type StockMoveFilter } from "@/components/rates/LiveStockTable";
import { mapStockRow } from "@/lib/dashboard-map";
import { mapMacroRow } from "@/lib/digest/compute";
import { createClient } from "@/lib/supabase/client";
import type { MacroRateRow, StockMasterRow } from "@/types/database";
import type { RateProductFilter } from "@/types/rates";

export function RatesClient() {
  const [stocks, setStocks] = useState<StockMasterRow[]>([]);
  const [macro, setMacro] = useState<MacroRateRow | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [stockQuery, setStockQuery] = useState("");
  const [stockMove, setStockMove] = useState<StockMoveFilter>("all");
  const [bankQuery, setBankQuery] = useState("");
  const [bankProduct, setBankProduct] = useState<RateProductFilter>("all");

  useEffect(() => {
    let cancelled = false;

    async function load() {
      setLoading(true);
      setError(null);
      const supabase = createClient();
      const [stockResult, macroResult] = await Promise.all([
        supabase.from("stocks_master").select("*").order("ticker").limit(1000),
        supabase
          .from("macro_rates")
          .select("*")
          .order("effective_date", { ascending: false })
          .limit(1)
          .maybeSingle(),
      ]);

      if (cancelled) {
        return;
      }
      if (stockResult.error) {
        setError(stockResult.error.message);
        setStocks([]);
      } else {
        setStocks((stockResult.data ?? []).map((row) => mapStockRow(row as Record<string, unknown>)));
      }
      if (!macroResult.error && macroResult.data) {
        setMacro(mapMacroRow(macroResult.data as Record<string, unknown>));
      }
      setLoading(false);
    }

    void load();
    return () => {
      cancelled = true;
    };
  }, []);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold text-slate-900">Market and bank rates</h1>
        <p className="mt-1 text-sm text-slate-500">
          Live DSE prices with Bangladesh Bank T-Bill yields and commercial bank FDR, DPS, and loan
          presets.
        </p>
      </div>
      {loading ? (
        <div className="rounded-xl border border-slate-200 bg-white p-5 text-sm text-slate-500 shadow-sm">
          Loading live rates…
        </div>
      ) : null}
      {error ? (
        <div className="rounded-xl border border-amber-200 bg-amber-50 p-5 text-sm text-amber-700">
          Live DSE feed delayed. Bank presets remain available. {error}
        </div>
      ) : null}
      {!loading && !error && stocks.length === 0 ? (
        <div className="rounded-xl border border-slate-200 bg-white p-5 text-sm text-slate-500 shadow-sm">
          No DSE prices are stored yet. Bank and T-Bill presets are listed below.
        </div>
      ) : null}
      {!loading && stocks.length > 0 ? (
        <LiveStockTable
          stocks={stocks}
          query={stockQuery}
          move={stockMove}
          onQueryChange={setStockQuery}
          onMoveChange={setStockMove}
        />
      ) : null}
      <BankRateTable
        macro={macro}
        query={bankQuery}
        product={bankProduct}
        onQueryChange={setBankQuery}
        onProductChange={setBankProduct}
      />
    </div>
  );
}
