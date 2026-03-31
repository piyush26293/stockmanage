import type { Transaction, PLResult, CostMethod } from '../types';

export function calculateAverageCost(
  transactions: Transaction[],
  currentPrice: number,
  assetId: string,
  symbol: string,
  name: string
): PLResult {
  const sorted = [...transactions].sort(
    (a, b) => new Date(a.date).getTime() - new Date(b.date).getTime()
  );

  let totalQuantity = 0;
  let totalCost = 0;
  let realizedPL = 0;

  for (const tx of sorted) {
    if (tx.type === 'buy') {
      const costWithFee = tx.quantity * tx.price + tx.fee;
      totalCost += costWithFee;
      totalQuantity += tx.quantity;
    } else if (tx.type === 'sell') {
      if (totalQuantity <= 0) continue;
      const avgCost = totalCost / totalQuantity;
      const proceeds = tx.quantity * tx.price - tx.fee;
      const costBasis = avgCost * tx.quantity;
      realizedPL += proceeds - costBasis;
      totalCost -= avgCost * tx.quantity;
      totalQuantity -= tx.quantity;
    }
  }

  const averageCostBasis = totalQuantity > 0 ? totalCost / totalQuantity : 0;
  const currentValue = totalQuantity * currentPrice;
  const unrealizedPL = totalQuantity > 0 ? currentValue - totalCost : 0;

  return {
    assetId,
    symbol,
    name,
    totalQuantity,
    averageCostBasis,
    totalCost,
    realizedPL,
    unrealizedPL,
    currentPrice,
    currentValue,
    transactions,
  };
}

export function calculateFIFO(
  transactions: Transaction[],
  currentPrice: number,
  assetId: string,
  symbol: string,
  name: string
): PLResult {
  const sorted = [...transactions].sort(
    (a, b) => new Date(a.date).getTime() - new Date(b.date).getTime()
  );

  // FIFO queue: each entry is { quantity, costPerUnit }
  const buyQueue: Array<{ quantity: number; costPerUnit: number }> = [];
  let realizedPL = 0;

  for (const tx of sorted) {
    if (tx.type === 'buy') {
      const costPerUnit = (tx.quantity * tx.price + tx.fee) / tx.quantity;
      buyQueue.push({ quantity: tx.quantity, costPerUnit });
    } else if (tx.type === 'sell') {
      let remaining = tx.quantity;
      const proceeds = tx.quantity * tx.price - tx.fee;
      let costBasis = 0;

      while (remaining > 0 && buyQueue.length > 0) {
        const oldest = buyQueue[0];
        const used = Math.min(oldest.quantity, remaining);
        costBasis += used * oldest.costPerUnit;
        oldest.quantity -= used;
        remaining -= used;
        if (oldest.quantity === 0) buyQueue.shift();
      }

      realizedPL += proceeds - costBasis;
    }
  }

  const totalQuantity = buyQueue.reduce((sum, b) => sum + b.quantity, 0);
  const totalCost = buyQueue.reduce((sum, b) => sum + b.quantity * b.costPerUnit, 0);
  const averageCostBasis = totalQuantity > 0 ? totalCost / totalQuantity : 0;
  const currentValue = totalQuantity * currentPrice;
  const unrealizedPL = totalQuantity > 0 ? currentValue - totalCost : 0;

  return {
    assetId,
    symbol,
    name,
    totalQuantity,
    averageCostBasis,
    totalCost,
    realizedPL,
    unrealizedPL,
    currentPrice,
    currentValue,
    transactions,
  };
}

export function calculatePL(
  transactions: Transaction[],
  currentPrice: number,
  assetId: string,
  symbol: string,
  name: string,
  method: CostMethod = 'AVERAGE_COST'
): PLResult {
  if (method === 'FIFO') {
    return calculateFIFO(transactions, currentPrice, assetId, symbol, name);
  }
  return calculateAverageCost(transactions, currentPrice, assetId, symbol, name);
}
