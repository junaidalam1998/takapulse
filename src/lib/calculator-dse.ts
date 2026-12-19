import {
  DSE_BROKERAGE_RATE,
  DSE_CDBL_MINIMUM,
  DSE_CDBL_RATE,
} from "@/lib/finance-constants";
import {
  assertNonNegative,
  assertPositive,
  roundMoney,
} from "@/lib/calculator-utils";
import type { DseTradeInput, DseTradeResult } from "@/types/finance";

function dseCdblFee(tradeValue: number, rate: number, minimum: number): number {
  return roundMoney(Math.max(minimum, tradeValue * rate));
}

function dseBreakEvenPrice(
  quantity: number,
  totalBuyCost: number,
  brokerageRate: number,
  cdblRate: number,
  cdblMinimum: number,
): number {
  const percentPrice =
    totalBuyCost / (quantity * (1 - brokerageRate - cdblRate));
  if (quantity * percentPrice * cdblRate >= cdblMinimum) {
    return roundMoney(percentPrice);
  }
  return roundMoney(
    (totalBuyCost + cdblMinimum) / (quantity * (1 - brokerageRate)),
  );
}

export function calculateDseTrade(input: DseTradeInput): DseTradeResult {
  assertPositive(input.quantity, "quantity");
  assertPositive(input.buyPrice, "buyPrice");
  assertPositive(input.sellPrice, "sellPrice");
  const brokerageRate = input.fees?.brokerageRate ?? DSE_BROKERAGE_RATE;
  const cdblRate = input.fees?.cdblRate ?? DSE_CDBL_RATE;
  const cdblMinimum = input.fees?.cdblMinimum ?? DSE_CDBL_MINIMUM;
  assertNonNegative(brokerageRate, "brokerageRate");
  assertNonNegative(cdblRate, "cdblRate");
  assertNonNegative(cdblMinimum, "cdblMinimum");
  const buyTradeValue = roundMoney(input.quantity * input.buyPrice);
  const sellTradeValue = roundMoney(input.quantity * input.sellPrice);
  const buyBrokerage = roundMoney(buyTradeValue * brokerageRate);
  const sellBrokerage = roundMoney(sellTradeValue * brokerageRate);
  const buyCdblFee = dseCdblFee(buyTradeValue, cdblRate, cdblMinimum);
  const sellCdblFee = dseCdblFee(sellTradeValue, cdblRate, cdblMinimum);
  const totalBuyCost = roundMoney(buyTradeValue + buyBrokerage + buyCdblFee);
  const netSellProceeds = roundMoney(
    sellTradeValue - sellBrokerage - sellCdblFee,
  );
  const netProfit = roundMoney(netSellProceeds - totalBuyCost);
  return {
    quantity: input.quantity,
    buyPrice: input.buyPrice,
    sellPrice: input.sellPrice,
    brokerageRate,
    cdblRate,
    cdblMinimum,
    buyTradeValue,
    sellTradeValue,
    buyBrokerage,
    sellBrokerage,
    buyCdblFee,
    sellCdblFee,
    totalBuyCost,
    netSellProceeds,
    breakEvenPrice: dseBreakEvenPrice(
      input.quantity,
      totalBuyCost,
      brokerageRate,
      cdblRate,
      cdblMinimum,
    ),
    netProfit,
    netProfitPercent: roundMoney((netProfit / totalBuyCost) * 100),
  };
}
