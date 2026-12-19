import {
  calculateDseTrade,
  calculateFdr,
  calculateShanchaypatra,
  calculateTBill,
} from "@/lib/calculators";
import {
  bestFdrQuote,
  findStock,
  tBillTenorForHorizon,
  tBillYield,
  TENURE_MONTHS,
} from "@/lib/market-data";
import type { ShanchaypatraHoldYears } from "@/types/finance";
import type { TenureKey } from "@/types/rates";

export type ComparatorId = "fdr" | "tbill" | "shanchaypatra" | "dse";

export interface ComparatorRow {
  id: ComparatorId;
  label: string;
  detail: string;
  available: boolean;
  unavailableBadge: string | null;
  netProfit: number | null;
  netMaturity: number | null;
  aitAmount: number | null;
  exciseDuty: number | null;
  rank: number | null;
}

export interface ComparatorInput {
  amount: number;
  tenure: TenureKey;
  hasETin: boolean;
  ticker: string;
  assumedAnnualReturnPercent: number;
}

function maxShareQuantity(amount: number, buyPrice: number): number {
  let quantity = Math.floor(amount / buyPrice);
  while (quantity > 0) {
    const trade = calculateDseTrade({
      quantity,
      buyPrice,
      sellPrice: buyPrice,
    });
    if (trade.totalBuyCost <= amount) {
      return quantity;
    }
    quantity -= 1;
  }
  return 0;
}

export function buildComparatorRows(input: ComparatorInput): ComparatorRow[] {
  const months = TENURE_MONTHS[input.tenure];
  const years = months / 12;
  const rows: ComparatorRow[] = [];

  const fdrQuote = bestFdrQuote(input.tenure);
  if (fdrQuote) {
    const fdr = calculateFdr({
      principal: input.amount,
      annualRatePercent: fdrQuote.annualRatePercent,
      tenureMonths: months,
      hasETin: input.hasETin,
    });
    rows.push({
      id: "fdr",
      label: "Best Bank FDR",
      detail: `${fdrQuote.bankName} · ${fdrQuote.annualRatePercent.toFixed(2)}%`,
      available: true,
      unavailableBadge: null,
      netProfit: fdr.netProfit,
      netMaturity: fdr.netMaturity,
      aitAmount: fdr.aitAmount,
      exciseDuty: fdr.exciseDuty,
      rank: null,
    });
  }

  const tenor = tBillTenorForHorizon(input.tenure);
  if (tenor === null) {
    rows.push({
      id: "tbill",
      label: "Bangladesh Bank T-Bill",
      detail: "Sovereign discount bill",
      available: false,
      unavailableBadge: "Up to 364 Days",
      netProfit: null,
      netMaturity: null,
      aitAmount: null,
      exciseDuty: null,
      rank: null,
    });
  } else {
    const tbill = calculateTBill({
      cashAmount: input.amount,
      annualYieldPercent: tBillYield(tenor),
      tenorDays: tenor,
      hasETin: input.hasETin,
    });
    rows.push({
      id: "tbill",
      label: "Bangladesh Bank T-Bill",
      detail: `${tenor}-day · ${tBillYield(tenor).toFixed(2)}%`,
      available: true,
      unavailableBadge: null,
      netProfit: tbill.netProfit,
      netMaturity: tbill.netMaturity,
      aitAmount: tbill.aitAmount,
      exciseDuty: tbill.exciseDuty,
      rank: null,
    });
  }

  if (input.tenure !== "3Y" && input.tenure !== "5Y") {
    rows.push({
      id: "shanchaypatra",
      label: "5-Year Shanchaypatra",
      detail: "National savings certificate",
      available: false,
      unavailableBadge: "3Y/5Y Only",
      netProfit: null,
      netMaturity: null,
      aitAmount: null,
      exciseDuty: null,
      rank: null,
    });
  } else {
    const holdYears: ShanchaypatraHoldYears = input.tenure === "3Y" ? 3 : 5;
    const certificate = calculateShanchaypatra({
      principal: input.amount,
      holdYears,
      hasETin: input.hasETin,
    });
    rows.push({
      id: "shanchaypatra",
      label: "5-Year Shanchaypatra",
      detail: `${holdYears}Y hold · ${certificate.annualRatePercent.toFixed(2)}%`,
      available: true,
      unavailableBadge: null,
      netProfit: certificate.netProfit,
      netMaturity: certificate.netMaturity,
      aitAmount: certificate.aitAmount,
      exciseDuty: certificate.exciseDuty,
      rank: null,
    });
  }

  const stock = findStock(input.ticker);
  if (!stock) {
    rows.push({
      id: "dse",
      label: "DSE Blue-Chip",
      detail: "No ticker selected",
      available: false,
      unavailableBadge: "Select a stock",
      netProfit: null,
      netMaturity: null,
      aitAmount: null,
      exciseDuty: null,
      rank: null,
    });
  } else {
    const quantity = maxShareQuantity(input.amount, stock.ltp);
    if (quantity <= 0) {
      rows.push({
        id: "dse",
        label: `DSE · ${stock.ticker}`,
        detail: stock.companyName,
        available: false,
        unavailableBadge: "Amount too small",
        netProfit: null,
        netMaturity: null,
        aitAmount: null,
        exciseDuty: null,
        rank: null,
      });
    } else {
      const sellPrice =
        Math.round(
          stock.ltp * (1 + input.assumedAnnualReturnPercent / 100) ** years * 100,
        ) / 100;
      const trade = calculateDseTrade({
        quantity,
        buyPrice: stock.ltp,
        sellPrice,
      });
      const leftover = input.amount - trade.totalBuyCost;
      rows.push({
        id: "dse",
        label: `DSE · ${stock.ticker}`,
        detail: `${quantity} shares · fees included`,
        available: true,
        unavailableBadge: null,
        netProfit: trade.netProfit,
        netMaturity: trade.netSellProceeds + leftover,
        aitAmount: 0,
        exciseDuty: 0,
        rank: null,
      });
    }
  }

  const ranked = rows
    .filter((row) => row.available && row.netProfit !== null)
    .sort((a, b) => (b.netProfit ?? 0) - (a.netProfit ?? 0));
  ranked.forEach((row, index) => {
    row.rank = index + 1;
  });
  return rows;
}
