"use client";

import { useMemo, useState } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { InvestTab } from "@/components/calculators/InvestTab";
import { LoanTab } from "@/components/calculators/LoanTab";
import { RatesTableTab } from "@/components/calculators/RatesTableTab";
import {
  parseCalculatorSearch,
  serializeCalculatorSearch,
  type CalculatorUrlState,
} from "@/lib/calculator-url";
import { findStock } from "@/lib/market-data";
import type { CalculatorTab, LoanProduct, RateProductFilter, TenureKey } from "@/types/rates";

export function CalculatorsClient() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const state = useMemo(
    () => parseCalculatorSearch(searchParams),
    [searchParams],
  );
  const [copied, setCopied] = useState(false);
  const [rateProduct, setRateProduct] = useState<RateProductFilter>("all");

  function commit(patch: Partial<CalculatorUrlState>): void {
    const next = { ...state, ...patch };
    router.replace(`${pathname}?${serializeCalculatorSearch(next)}`, {
      scroll: false,
    });
  }

  async function shareScenario(): Promise<void> {
    const query = serializeCalculatorSearch(state);
    const url = `${window.location.origin}${pathname}?${query}`;
    try {
      await navigator.clipboard.writeText(url);
    } catch {
      const area = document.createElement("textarea");
      area.value = url;
      area.setAttribute("readonly", "");
      area.style.position = "fixed";
      area.style.left = "-9999px";
      document.body.appendChild(area);
      area.select();
      document.execCommand("copy");
      area.remove();
    }
    setCopied(true);
    window.setTimeout(() => setCopied(false), 2000);
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-slate-900">
            Compare & Plan
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Public calculators for parking cash, DPS, loans, and bank rates.
          </p>
        </div>
        <Button onClick={() => void shareScenario()}>
          {copied ? "Link copied" : "Share Scenario"}
        </Button>
      </div>
      <Tabs
        value={state.tab}
        onValueChange={(value) => {
          if (value === "invest" || value === "loan" || value === "rates") {
            commit({ tab: value as CalculatorTab });
          }
        }}
      >
        <TabsList className="w-full sm:w-fit">
          <TabsTrigger value="invest">Invest</TabsTrigger>
          <TabsTrigger value="loan">Loan</TabsTrigger>
          <TabsTrigger value="rates">Rates</TabsTrigger>
        </TabsList>
        <TabsContent value="invest" className="pt-4">
          <InvestTab
            amount={state.amount}
            tenure={state.tenure}
            hasETin={state.hasETin}
            ticker={state.ticker}
            assumedReturn={state.assumedReturn}
            dpsEnabled={state.dpsEnabled}
            dpsInstallment={state.dpsInstallment}
            onAmountChange={(amount) => commit({ amount })}
            onTenureChange={(tenure: TenureKey) => commit({ tenure })}
            onTinChange={(hasETin) => commit({ hasETin })}
            onTickerChange={(ticker) => {
              const stock = findStock(ticker);
              commit({
                ticker,
                assumedReturn: stock?.dividendYield ?? state.assumedReturn,
              });
            }}
            onAssumedReturnChange={(assumedReturn) => commit({ assumedReturn })}
            onDpsEnabledChange={(dpsEnabled) => commit({ dpsEnabled })}
            onDpsInstallmentChange={(dpsInstallment) => commit({ dpsInstallment })}
          />
        </TabsContent>
        <TabsContent value="loan" className="pt-4">
          <LoanTab
            bankId={state.loanBankId}
            product={state.loanProduct}
            amount={state.loanAmount}
            tenureMonths={state.loanTenureMonths}
            onBankChange={(loanBankId) => commit({ loanBankId })}
            onProductChange={(loanProduct: LoanProduct) => commit({ loanProduct })}
            onAmountChange={(loanAmount) => commit({ loanAmount })}
            onTenureChange={(loanTenureMonths) => commit({ loanTenureMonths })}
          />
        </TabsContent>
        <TabsContent value="rates" className="pt-4">
          <RatesTableTab
            query={state.ratesQuery}
            product={rateProduct}
            onQueryChange={(ratesQuery) => commit({ ratesQuery })}
            onProductChange={setRateProduct}
          />
        </TabsContent>
      </Tabs>
    </div>
  );
}
