"use client";

import { calculateDps } from "@/lib/calculators";
import { formatBdt } from "@/lib/formatters";
import { bestDpsQuote, TENURE_MONTHS } from "@/lib/market-data";
import { MoneyField } from "@/components/calculators/MoneyField";
import type { TenureKey } from "@/types/rates";

interface DpsPlannerProps {
  installment: number;
  tenure: TenureKey;
  hasETin: boolean;
  onInstallmentChange: (value: number) => void;
}

export function DpsPlanner({
  installment,
  tenure,
  hasETin,
  onInstallmentChange,
}: DpsPlannerProps) {
  const quote = bestDpsQuote(tenure === "3Y" || tenure === "5Y" ? tenure : "5Y");
  const months = tenure === "3Y" || tenure === "5Y" ? TENURE_MONTHS[tenure] : 60;
  const invalid = installment <= 0;

  const result =
    !invalid && quote
      ? calculateDps({
          monthlyInstallment: installment,
          annualRatePercent: quote.annualRatePercent,
          tenureMonths: months,
          hasETin,
        })
      : null;

  return (
    <div className="space-y-4 rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
      <div>
        <h3 className="text-base font-medium text-slate-900">Monthly DPS Planner</h3>
        <p className="text-sm text-slate-500">
          Monthly compounding with AIT and yearly excise duty.
          {tenure !== "3Y" && tenure !== "5Y"
            ? " Showing a 5-year DPS because bank schemes start at 3 years."
            : null}
        </p>
      </div>
      <MoneyField
        id="dps-installment"
        label="Monthly installment"
        value={installment}
        onChange={onInstallmentChange}
        helper={invalid ? "Enter an amount greater than ৳ 0" : null}
      />
      {result && quote ? (
        <dl className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <div>
            <dt className="text-xs text-slate-500">Best DPS preset</dt>
            <dd className="tabular-nums text-slate-900">
              {quote.bankName} · {quote.annualRatePercent.toFixed(2)}%
            </dd>
          </div>
          <div>
            <dt className="text-xs text-slate-500">Total deposited</dt>
            <dd className="tabular-nums">{formatBdt(result.totalDeposited)}</dd>
          </div>
          <div>
            <dt className="text-xs text-slate-500">AIT</dt>
            <dd className="tabular-nums text-rose-600">
              {formatBdt(result.aitAmount, { decimals: 2 })}
            </dd>
          </div>
          <div>
            <dt className="text-xs text-slate-500">Excise duty</dt>
            <dd className="tabular-nums text-rose-600">
              {formatBdt(result.exciseDuty, { decimals: 2 })}
            </dd>
          </div>
          <div>
            <dt className="text-xs text-slate-500">Net profit</dt>
            <dd className="tabular-nums text-emerald-600">
              {formatBdt(result.netProfit, { decimals: 2 })}
            </dd>
          </div>
          <div>
            <dt className="text-xs text-slate-500">Net maturity</dt>
            <dd className="tabular-nums font-medium">
              {formatBdt(result.netMaturity, { decimals: 2 })}
            </dd>
          </div>
        </dl>
      ) : (
        <p className="text-sm text-slate-500">
          Enter a monthly installment greater than ৳ 0 to project DPS maturity.
        </p>
      )}
    </div>
  );
}
