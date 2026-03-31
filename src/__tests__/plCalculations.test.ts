import { describe, it, expect } from 'vitest';
import { calculateAverageCost, calculateFIFO, calculatePL } from '../lib/plCalculations';
import type { Transaction } from '../types';

function makeTx(overrides: Partial<Transaction> & { type: 'buy' | 'sell' }): Transaction {
  return {
    id: Math.random().toString(36).slice(2),
    portfolioId: 'p1',
    assetId: 'a1',
    fee: 0,
    date: new Date('2024-01-01'),
    createdAt: new Date('2024-01-01'),
    quantity: 0,
    price: 0,
    ...overrides,
  };
}

describe('calculateAverageCost', () => {
  it('returns zero result for empty transactions', () => {
    const result = calculateAverageCost([], 100, 'a1', 'AAPL', 'Apple');
    expect(result.totalQuantity).toBe(0);
    expect(result.totalCost).toBe(0);
    expect(result.realizedPL).toBe(0);
    expect(result.unrealizedPL).toBe(0);
    expect(result.currentValue).toBe(0);
  });

  it('calculates simple buy and hold', () => {
    const txs = [makeTx({ type: 'buy', quantity: 10, price: 100, fee: 0 })];
    const result = calculateAverageCost(txs, 150, 'a1', 'AAPL', 'Apple');
    expect(result.totalQuantity).toBe(10);
    expect(result.totalCost).toBe(1000);
    expect(result.averageCostBasis).toBe(100);
    expect(result.currentValue).toBe(1500);
    expect(result.unrealizedPL).toBe(500);
    expect(result.realizedPL).toBe(0);
  });

  it('calculates average cost after multiple buys', () => {
    const txs = [
      makeTx({ type: 'buy', quantity: 10, price: 100, fee: 0, date: new Date('2024-01-01') }),
      makeTx({ type: 'buy', quantity: 10, price: 200, fee: 0, date: new Date('2024-01-02') }),
    ];
    const result = calculateAverageCost(txs, 150, 'a1', 'AAPL', 'Apple');
    expect(result.totalQuantity).toBe(20);
    expect(result.totalCost).toBe(3000);
    expect(result.averageCostBasis).toBe(150);
    expect(result.unrealizedPL).toBe(0); // current price = avg cost
  });

  it('calculates realized P/L on sell (average cost)', () => {
    const txs = [
      makeTx({ type: 'buy', quantity: 10, price: 100, fee: 0, date: new Date('2024-01-01') }),
      makeTx({ type: 'sell', quantity: 5, price: 150, fee: 0, date: new Date('2024-01-02') }),
    ];
    const result = calculateAverageCost(txs, 150, 'a1', 'AAPL', 'Apple');
    // Realized: sell 5 @ 150 = 750, cost = 5 * 100 = 500, P/L = 250
    expect(result.realizedPL).toBe(250);
    expect(result.totalQuantity).toBe(5);
  });

  it('includes fees in cost basis', () => {
    const txs = [makeTx({ type: 'buy', quantity: 10, price: 100, fee: 10 })];
    const result = calculateAverageCost(txs, 100, 'a1', 'AAPL', 'Apple');
    expect(result.totalCost).toBe(1010);
    expect(result.averageCostBasis).toBe(101);
  });

  it('deducts fees from sell proceeds', () => {
    const txs = [
      makeTx({ type: 'buy', quantity: 10, price: 100, fee: 0, date: new Date('2024-01-01') }),
      makeTx({ type: 'sell', quantity: 10, price: 100, fee: 10, date: new Date('2024-01-02') }),
    ];
    const result = calculateAverageCost(txs, 0, 'a1', 'AAPL', 'Apple');
    // Proceeds = 1000 - 10 = 990, cost = 1000, P/L = -10
    expect(result.realizedPL).toBe(-10);
    expect(result.totalQuantity).toBe(0);
  });

  it('handles selling all positions', () => {
    const txs = [
      makeTx({ type: 'buy', quantity: 5, price: 100, fee: 0, date: new Date('2024-01-01') }),
      makeTx({ type: 'sell', quantity: 5, price: 200, fee: 0, date: new Date('2024-01-02') }),
    ];
    const result = calculateAverageCost(txs, 200, 'a1', 'AAPL', 'Apple');
    expect(result.totalQuantity).toBe(0);
    expect(result.realizedPL).toBe(500);
    expect(result.unrealizedPL).toBe(0);
    expect(result.currentValue).toBe(0);
  });

  it('handles multiple partial sells correctly', () => {
    const txs = [
      makeTx({ type: 'buy', quantity: 100, price: 10, fee: 0, date: new Date('2024-01-01') }),
      makeTx({ type: 'sell', quantity: 30, price: 20, fee: 0, date: new Date('2024-01-02') }),
      makeTx({ type: 'sell', quantity: 30, price: 15, fee: 0, date: new Date('2024-01-03') }),
    ];
    const result = calculateAverageCost(txs, 12, 'a1', 'AAPL', 'Apple');
    // First sell: 30 * 20 - 30 * 10 = 300
    // Second sell: 30 * 15 - 30 * 10 = 150
    expect(result.realizedPL).toBeCloseTo(450);
    expect(result.totalQuantity).toBe(40);
  });
});

describe('calculateFIFO', () => {
  it('returns zero result for empty transactions', () => {
    const result = calculateFIFO([], 100, 'a1', 'AAPL', 'Apple');
    expect(result.totalQuantity).toBe(0);
    expect(result.realizedPL).toBe(0);
  });

  it('calculates FIFO realized P/L with two buy lots', () => {
    const txs = [
      makeTx({ type: 'buy', quantity: 10, price: 100, fee: 0, date: new Date('2024-01-01') }),
      makeTx({ type: 'buy', quantity: 10, price: 200, fee: 0, date: new Date('2024-01-02') }),
      makeTx({ type: 'sell', quantity: 10, price: 150, fee: 0, date: new Date('2024-01-03') }),
    ];
    const result = calculateFIFO(txs, 150, 'a1', 'AAPL', 'Apple');
    // FIFO: sells first lot (cost 100), proceeds 150*10=1500, cost 100*10=1000, P/L = 500
    expect(result.realizedPL).toBe(500);
    expect(result.totalQuantity).toBe(10);
    // Remaining: 10 @ 200
    expect(result.averageCostBasis).toBe(200);
  });

  it('handles partial sell across multiple lots in FIFO order', () => {
    const txs = [
      makeTx({ type: 'buy', quantity: 5, price: 100, fee: 0, date: new Date('2024-01-01') }),
      makeTx({ type: 'buy', quantity: 5, price: 200, fee: 0, date: new Date('2024-01-02') }),
      makeTx({ type: 'sell', quantity: 8, price: 150, fee: 0, date: new Date('2024-01-03') }),
    ];
    const result = calculateFIFO(txs, 150, 'a1', 'AAPL', 'Apple');
    // Sell 5 @ 100 cost + 3 @ 200 cost = 500 + 600 = 1100
    // Proceeds = 8 * 150 = 1200
    // Realized P/L = 1200 - 1100 = 100
    expect(result.realizedPL).toBe(100);
    expect(result.totalQuantity).toBe(2); // 2 remaining from second lot
  });

  it('calculates unrealized P/L for remaining FIFO lots', () => {
    const txs = [
      makeTx({ type: 'buy', quantity: 10, price: 100, fee: 0, date: new Date('2024-01-01') }),
    ];
    const result = calculateFIFO(txs, 150, 'a1', 'AAPL', 'Apple');
    expect(result.unrealizedPL).toBe(500);
    expect(result.currentValue).toBe(1500);
  });
});

describe('calculatePL', () => {
  it('dispatches to AVERAGE_COST by default', () => {
    const txs = [makeTx({ type: 'buy', quantity: 10, price: 100 })];
    const result = calculatePL(txs, 100, 'a1', 'AAPL', 'Apple');
    expect(result.averageCostBasis).toBe(100);
  });

  it('dispatches to FIFO when specified', () => {
    const txs = [
      makeTx({ type: 'buy', quantity: 10, price: 100, date: new Date('2024-01-01') }),
      makeTx({ type: 'buy', quantity: 10, price: 200, date: new Date('2024-01-02') }),
      makeTx({ type: 'sell', quantity: 10, price: 150, date: new Date('2024-01-03') }),
    ];
    const avgResult = calculatePL(txs, 150, 'a1', 'AAPL', 'Apple', 'AVERAGE_COST');
    const fifoResult = calculatePL(txs, 150, 'a1', 'AAPL', 'Apple', 'FIFO');
    // FIFO should show higher realized P/L (sold cheaper lot first)
    expect(fifoResult.realizedPL).toBeGreaterThan(avgResult.realizedPL);
  });
});
