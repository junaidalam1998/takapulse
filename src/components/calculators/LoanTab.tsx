"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { AmortizationTable } from "@/components/calculators/AmortizationTable";
import { MoneyField } from "@/components/calculators/MoneyField";
import { calculateLoan } from "@/lib/calculators";
import { formatBdt } from "@/lib/formatters";
import { findBank, loanQuote, RATES } from "@/lib/market-data";
import type { LoanProduct } from "@/types/rates";

interface LoanTabProps {
  bankId: string;
  product: LoanProduct;
  amount: number;
  tenureMonths: number;
  onBankChange: (value: string) => void;
  onProductChange: (value: LoanProduct) => void;
  onAmountChange: (value: number) => void;
  onTenureChange: (value: number) => void;
}

export function LoanTab({
  bankId,
  product,
  amount,
  tenureMonths,
  onBankChange,
  onProductChange,
  onAmountChange,
  onTenureChange,
}: LoanTabProps) {
  const [showSchedule, setShowSchedule] = useState(false);
  const bank = findBank(bankId) ?? RATES.banks[0];
  const quote = loanQuote(bank.id, product);
  const invalidAmount = amount <= 0;
  const invalidTenure = tenureMonths <= 0;
  const result =
    !invalidAmount && !invalidTenure
      ? calculateLoan({
          principal: amount,
          annualRatePercent: quote.rate,
          tenureMonths,
          processingFeePercent: quote.processingFeePercent,
        })
      : null;

  return (
    <div className="space-y-5">
      <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
        <h2 className="text-lg font-medium text-slate-900">Loan EMI & True Cost</h2>
        <p className="mt-1 text-sm text-slate-500">
          Reducing-balance EMI with processing fee and 15% VAT on that fee.
        </p>
        <div className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-2">
          <div className="space-y-1.5">
            <Label>Bank</Label>
            <Select
              value={bank.id}
              onValueChange={(value) => {
                if (typeof value === "string") onBankChange(value);
              }}
            >
              <SelectTrigger className="w-full">
                <SelectValue>{bank.name}</SelectValue>
              </SelectTrigger>
              <SelectContent>
                {RATES.banks.map((item) => (
                  <SelectItem key={item.id} value={item.id}>
                    {item.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-1.5">
            <Label>Product</Label>
            <Select
              value={product}
              onValueChange={(value) => {
                if (value === "personal" || value === "home" || value === "car") {
                  onProductChange(value);
                }
              }}
            >
              <SelectTrigger className="w-full">
                <SelectValue>
                  {product === "home"
                    ? "Home Loan"
                    : product === "car"
                      ? "Car Loan"
                      : "Personal Loan"}
                </SelectValue>
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="personal">Personal Loan</SelectItem>
                <SelectItem value="home">Home Loan</SelectItem>
                <SelectItem value="car">Car Loan</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <MoneyField
            id="loan-amount"
            label="Loan amount"
            value={amount}
            onChange={onAmountChange}
            helper={invalidAmount ? "Enter an amount greater than ৳ 0" : null}
          />
          <MoneyField
            id="loan-tenure"
            label="Tenure (months)"
            value={tenureMonths}
            onChange={onTenureChange}
            helper={invalidTenure ? "Enter a tenure greater than 0" : null}
          />
        </div>
      </div>
      {result ? (
        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
          <dl className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
            <div>
              <dt className="text-xs text-slate-500">Preset rate</dt>
              <dd className="tabular-nums">{quote.rate.toFixed(2)}%</dd>
            </div>
            <div>
              <dt className="text-xs text-slate-500">Monthly EMI</dt>
              <dd className="tabular-nums font-medium">
                {formatBdt(result.emi, { decimals: 2 })}
              </dd>
            </div>
            <div>
              <dt className="text-xs text-slate-500">Processing fee</dt>
              <dd className="tabular-nums">{formatBdt(result.processingFee, { decimals: 2 })}</dd>
            </div>
            <div>
              <dt className="text-xs text-slate-500">VAT on fee (15%)</dt>
              <dd className="tabular-nums text-rose-600">
                {formatBdt(result.vatOnProcessingFee, { decimals: 2 })}
              </dd>
            </div>
            <div>
              <dt className="text-xs text-slate-500">Net disbursed cash</dt>
              <dd className="tabular-nums">
                {formatBdt(result.netDisbursedCash, { decimals: 2 })}
              </dd>
            </div>
            <div>
              <dt className="text-xs text-slate-500">True cost</dt>
              <dd className="tabular-nums text-rose-600">
                {formatBdt(result.trueCost, { decimals: 2 })}
              </dd>
            </div>
          </dl>
          <Button
            className="mt-4"
            variant="outline"
            onClick={() => setShowSchedule((open) => !open)}
          >
            {showSchedule ? "Hide amortization table" : "Show amortization table"}
          </Button>
          {showSchedule ? (
            <div className="mt-4">
              <AmortizationTable schedule={result.schedule} />
            </div>
          ) : null}
        </div>
      ) : (
        <div className="rounded-xl border border-slate-200 bg-white p-5 text-sm text-slate-500">
          Enter a loan amount and tenure greater than 0 to calculate EMI.
        </div>
      )}
    </div>
  );
}
