"use client";

import { Switch } from "@/components/ui/switch";
import { DpsPlanner } from "@/components/calculators/DpsPlanner";
import { InvestControls } from "@/components/calculators/InvestControls";
import { StockVsFixedComparator } from "@/components/calculators/StockVsFixedComparator";
import { buildComparatorRows } from "@/lib/compare";
import type { TenureKey } from "@/types/rates";

interface InvestTabProps {
  amount: number;
  tenure: TenureKey;
  hasETin: boolean;
  ticker: string;
  assumedReturn: number;
  dpsEnabled: boolean;
  dpsInstallment: number;
  onAmountChange: (value: number) => void;
  onTenureChange: (value: TenureKey) => void;
  onTinChange: (value: boolean) => void;
  onTickerChange: (value: string) => void;
  onAssumedReturnChange: (value: number) => void;
  onDpsEnabledChange: (value: boolean) => void;
  onDpsInstallmentChange: (value: number) => void;
}

export function InvestTab({
  amount,
  tenure,
  hasETin,
  ticker,
  assumedReturn,
  dpsEnabled,
  dpsInstallment,
  onAmountChange,
  onTenureChange,
  onTinChange,
  onTickerChange,
  onAssumedReturnChange,
  onDpsEnabledChange,
  onDpsInstallmentChange,
}: InvestTabProps) {
  const amountValid = amount > 0;
  const rows = amountValid
    ? buildComparatorRows({
        amount,
        tenure,
        hasETin,
        ticker,
        assumedAnnualReturnPercent: assumedReturn,
      })
    : [];

  return (
    <div className="space-y-5">
      <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
        <h2 className="text-lg font-medium text-slate-900">Where to Park My Taka</h2>
        <p className="mt-1 text-sm text-slate-500">
          Rank net take-home profit after 2026 AIT and excise duty. DSE results
          include 0.35% brokerage and CDBL fees.
        </p>
        <div className="mt-4">
          <InvestControls
            amount={amount}
            tenure={tenure}
            hasETin={hasETin}
            ticker={ticker}
            assumedReturn={assumedReturn}
            onAmountChange={onAmountChange}
            onTenureChange={onTenureChange}
            onTinChange={onTinChange}
            onTickerChange={onTickerChange}
            onAssumedReturnChange={onAssumedReturnChange}
          />
        </div>
      </div>
      <StockVsFixedComparator rows={rows} amountValid={amountValid} />
      <div className="flex items-center justify-between rounded-xl border border-slate-200 bg-white px-4 py-3">
        <div>
          <p className="text-sm font-medium text-slate-900">Monthly DPS Planner</p>
          <p className="text-xs text-slate-500">Toggle a monthly deposit plan beside the lump-sum ranking.</p>
        </div>
        <Switch
          checked={dpsEnabled}
          onCheckedChange={onDpsEnabledChange}
          aria-label="Monthly DPS Planner"
        />
      </div>
      {dpsEnabled ? (
        <DpsPlanner
          installment={dpsInstallment}
          tenure={tenure}
          hasETin={hasETin}
          onInstallmentChange={onDpsInstallmentChange}
        />
      ) : null}
    </div>
  );
}
