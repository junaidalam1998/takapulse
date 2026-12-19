import { isTenureKey } from "@/lib/market-data";
import type { CalculatorTab, LoanProduct, TenureKey } from "@/types/rates";

export interface CalculatorUrlState {
  tab: CalculatorTab;
  amount: number;
  tenure: TenureKey;
  hasETin: boolean;
  dpsEnabled: boolean;
  dpsInstallment: number;
  ticker: string;
  assumedReturn: number;
  loanProduct: LoanProduct;
  loanBankId: string;
  loanAmount: number;
  loanTenureMonths: number;
  ratesQuery: string;
}

export const DEFAULT_CALCULATOR_STATE: CalculatorUrlState = {
  tab: "invest",
  amount: 500_000,
  tenure: "1Y",
  hasETin: true,
  dpsEnabled: false,
  dpsInstallment: 5_000,
  ticker: "GP",
  assumedReturn: 8.19,
  loanProduct: "personal",
  loanBankId: "brac",
  loanAmount: 500_000,
  loanTenureMonths: 36,
  ratesQuery: "",
};

function parseNumber(value: string | null, fallback: number): number {
  if (value === null || value.trim() === "") return fallback;
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : fallback;
}

function parseTab(value: string | null): CalculatorTab {
  if (value === "loan" || value === "rates" || value === "invest") return value;
  return "invest";
}

function parseLoanProduct(value: string | null): LoanProduct {
  if (value === "home" || value === "car" || value === "personal") return value;
  return "personal";
}

export function parseCalculatorSearch(
  params: URLSearchParams,
): CalculatorUrlState {
  const tenureRaw = params.get("tenure") ?? DEFAULT_CALCULATOR_STATE.tenure;
  return {
    tab: parseTab(params.get("tab")),
    amount: Math.max(0, parseNumber(params.get("amount"), DEFAULT_CALCULATOR_STATE.amount)),
    tenure: isTenureKey(tenureRaw) ? tenureRaw : DEFAULT_CALCULATOR_STATE.tenure,
    hasETin: params.get("tin") !== "0",
    dpsEnabled: params.get("dps") === "1",
    dpsInstallment: Math.max(
      0,
      parseNumber(params.get("dpsAmt"), DEFAULT_CALCULATOR_STATE.dpsInstallment),
    ),
    ticker: params.get("stock") ?? DEFAULT_CALCULATOR_STATE.ticker,
    assumedReturn: parseNumber(
      params.get("dseRet"),
      DEFAULT_CALCULATOR_STATE.assumedReturn,
    ),
    loanProduct: parseLoanProduct(params.get("loan")),
    loanBankId: params.get("bank") ?? DEFAULT_CALCULATOR_STATE.loanBankId,
    loanAmount: Math.max(
      0,
      parseNumber(params.get("loanAmt"), DEFAULT_CALCULATOR_STATE.loanAmount),
    ),
    loanTenureMonths: Math.max(
      1,
      Math.round(
        parseNumber(params.get("loanTen"), DEFAULT_CALCULATOR_STATE.loanTenureMonths),
      ),
    ),
    ratesQuery: params.get("q") ?? "",
  };
}

export function serializeCalculatorSearch(state: CalculatorUrlState): string {
  const params = new URLSearchParams();
  params.set("tab", state.tab);
  params.set("amount", String(state.amount));
  params.set("tenure", state.tenure);
  params.set("tin", state.hasETin ? "1" : "0");
  params.set("dps", state.dpsEnabled ? "1" : "0");
  params.set("dpsAmt", String(state.dpsInstallment));
  params.set("stock", state.ticker);
  params.set("dseRet", String(state.assumedReturn));
  params.set("loan", state.loanProduct);
  params.set("bank", state.loanBankId);
  params.set("loanAmt", String(state.loanAmount));
  params.set("loanTen", String(state.loanTenureMonths));
  if (state.ratesQuery.trim() !== "") {
    params.set("q", state.ratesQuery.trim());
  }
  return params.toString();
}
