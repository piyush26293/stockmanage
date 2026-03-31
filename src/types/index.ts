export interface Asset {
  id: string;
  portfolioId: string;
  name: string;
  symbol: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface Transaction {
  id: string;
  portfolioId: string;
  assetId: string;
  type: 'buy' | 'sell';
  quantity: number;
  price: number;
  fee: number;
  date: Date;
  createdAt: Date;
}

export interface Portfolio {
  id: string;
  userId: string;
  name: string;
  description?: string;
  createdAt: Date;
  updatedAt: Date;
}

export type CostMethod = 'AVERAGE_COST' | 'FIFO';

export interface PLResult {
  assetId: string;
  symbol: string;
  name: string;
  totalQuantity: number;
  averageCostBasis: number;
  totalCost: number;
  realizedPL: number;
  unrealizedPL: number;
  currentPrice: number;
  currentValue: number;
  transactions: Transaction[];
}

export interface PortfolioSummary {
  totalValue: number;
  totalCost: number;
  totalRealizedPL: number;
  totalUnrealizedPL: number;
  assets: PLResult[];
}
