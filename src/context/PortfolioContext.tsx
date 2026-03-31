import {
  createContext,
  useContext,
  useReducer,
  useCallback,
  type ReactNode,
} from 'react';
import type { Portfolio, Asset, Transaction, PLResult, CostMethod, PortfolioSummary } from '../types';
import * as firestoreService from '../services/firestore';
import { getPrices } from '../services/priceApi';
import { calculatePL } from '../lib/plCalculations';

// ---- State ----
interface PortfolioState {
  userId: string;
  portfolios: Portfolio[];
  selectedPortfolioId: string | null;
  assets: Asset[];
  transactions: Transaction[];
  prices: Record<string, number>;
  costMethod: CostMethod;
  loading: boolean;
  error: string | null;
}

const initialState: PortfolioState = {
  // Demo user ID — replace with real auth (e.g. Firebase Auth) in production
  userId: 'demo-user',
  portfolios: [],
  selectedPortfolioId: null,
  assets: [],
  transactions: [],
  prices: {},
  costMethod: 'AVERAGE_COST',
  loading: false,
  error: null,
};

// ---- Actions ----
type Action =
  | { type: 'SET_LOADING'; payload: boolean }
  | { type: 'SET_ERROR'; payload: string | null }
  | { type: 'SET_PORTFOLIOS'; payload: Portfolio[] }
  | { type: 'ADD_PORTFOLIO'; payload: Portfolio }
  | { type: 'UPDATE_PORTFOLIO'; payload: Portfolio }
  | { type: 'REMOVE_PORTFOLIO'; payload: string }
  | { type: 'SELECT_PORTFOLIO'; payload: string | null }
  | { type: 'SET_ASSETS'; payload: Asset[] }
  | { type: 'ADD_ASSET'; payload: Asset }
  | { type: 'UPDATE_ASSET'; payload: Asset }
  | { type: 'REMOVE_ASSET'; payload: string }
  | { type: 'SET_TRANSACTIONS'; payload: Transaction[] }
  | { type: 'ADD_TRANSACTION'; payload: Transaction }
  | { type: 'REMOVE_TRANSACTION'; payload: string }
  | { type: 'SET_PRICES'; payload: Record<string, number> }
  | { type: 'SET_COST_METHOD'; payload: CostMethod };

function reducer(state: PortfolioState, action: Action): PortfolioState {
  switch (action.type) {
    case 'SET_LOADING': return { ...state, loading: action.payload };
    case 'SET_ERROR': return { ...state, error: action.payload };
    case 'SET_PORTFOLIOS': return { ...state, portfolios: action.payload };
    case 'ADD_PORTFOLIO': return { ...state, portfolios: [...state.portfolios, action.payload] };
    case 'UPDATE_PORTFOLIO':
      return { ...state, portfolios: state.portfolios.map(p => p.id === action.payload.id ? action.payload : p) };
    case 'REMOVE_PORTFOLIO':
      return { ...state, portfolios: state.portfolios.filter(p => p.id !== action.payload) };
    case 'SELECT_PORTFOLIO':
      return { ...state, selectedPortfolioId: action.payload, assets: [], transactions: [] };
    case 'SET_ASSETS': return { ...state, assets: action.payload };
    case 'ADD_ASSET': return { ...state, assets: [...state.assets, action.payload] };
    case 'UPDATE_ASSET':
      return { ...state, assets: state.assets.map(a => a.id === action.payload.id ? action.payload : a) };
    case 'REMOVE_ASSET':
      return { ...state, assets: state.assets.filter(a => a.id !== action.payload) };
    case 'SET_TRANSACTIONS': return { ...state, transactions: action.payload };
    case 'ADD_TRANSACTION': return { ...state, transactions: [action.payload, ...state.transactions] };
    case 'REMOVE_TRANSACTION':
      return { ...state, transactions: state.transactions.filter(t => t.id !== action.payload) };
    case 'SET_PRICES': return { ...state, prices: { ...state.prices, ...action.payload } };
    case 'SET_COST_METHOD': return { ...state, costMethod: action.payload };
    default: return state;
  }
}

// ---- Context ----
interface PortfolioContextValue {
  state: PortfolioState;
  loadPortfolios: () => Promise<void>;
  createPortfolio: (name: string, description?: string) => Promise<void>;
  updatePortfolio: (id: string, name: string, description?: string) => Promise<void>;
  deletePortfolio: (id: string) => Promise<void>;
  selectPortfolio: (id: string | null) => void;
  loadPortfolioData: (portfolioId: string) => Promise<void>;
  createAsset: (name: string, symbol: string) => Promise<void>;
  updateAsset: (id: string, name: string, symbol: string) => Promise<void>;
  deleteAsset: (id: string) => Promise<void>;
  createTransaction: (data: Omit<Transaction, 'id' | 'portfolioId' | 'createdAt'>) => Promise<void>;
  deleteTransaction: (id: string) => Promise<void>;
  setCostMethod: (method: CostMethod) => void;
  getPortfolioSummary: () => PortfolioSummary;
  refreshPrices: () => Promise<void>;
}

const PortfolioContext = createContext<PortfolioContextValue | undefined>(undefined);

export function PortfolioProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(reducer, initialState);

  const loadPortfolios = useCallback(async () => {
    dispatch({ type: 'SET_LOADING', payload: true });
    try {
      const portfolios = await firestoreService.getPortfolios(state.userId);
      dispatch({ type: 'SET_PORTFOLIOS', payload: portfolios });
    } catch (e) {
      dispatch({ type: 'SET_ERROR', payload: String(e) });
    } finally {
      dispatch({ type: 'SET_LOADING', payload: false });
    }
  }, [state.userId]);

  const createPortfolio = useCallback(async (name: string, description?: string) => {
    const p = await firestoreService.createPortfolio(state.userId, { name, description });
    dispatch({ type: 'ADD_PORTFOLIO', payload: p });
  }, [state.userId]);

  const updatePortfolio = useCallback(async (id: string, name: string, description?: string) => {
    await firestoreService.updatePortfolio(state.userId, id, { name, description });
    const existing = state.portfolios.find(p => p.id === id);
    if (existing) {
      dispatch({ type: 'UPDATE_PORTFOLIO', payload: { ...existing, name, description, updatedAt: new Date() } });
    }
  }, [state.userId, state.portfolios]);

  const deletePortfolio = useCallback(async (id: string) => {
    await firestoreService.deletePortfolio(state.userId, id);
    dispatch({ type: 'REMOVE_PORTFOLIO', payload: id });
  }, [state.userId]);

  const selectPortfolio = useCallback((id: string | null) => {
    dispatch({ type: 'SELECT_PORTFOLIO', payload: id });
  }, []);

  const loadPortfolioData = useCallback(async (portfolioId: string) => {
    dispatch({ type: 'SET_LOADING', payload: true });
    try {
      const [assets, transactions] = await Promise.all([
        firestoreService.getAssets(state.userId, portfolioId),
        firestoreService.getTransactions(state.userId, portfolioId),
      ]);
      dispatch({ type: 'SET_ASSETS', payload: assets });
      dispatch({ type: 'SET_TRANSACTIONS', payload: transactions });
      
      // Fetch prices for all symbols
      const symbols = assets.map(a => a.symbol);
      if (symbols.length > 0) {
        const prices = await getPrices(symbols);
        dispatch({ type: 'SET_PRICES', payload: prices });
      }
    } catch (e) {
      dispatch({ type: 'SET_ERROR', payload: String(e) });
    } finally {
      dispatch({ type: 'SET_LOADING', payload: false });
    }
  }, [state.userId]);

  const createAsset = useCallback(async (name: string, symbol: string) => {
    if (!state.selectedPortfolioId) return;
    const asset = await firestoreService.createAsset(state.userId, state.selectedPortfolioId, { name, symbol: symbol.toUpperCase() });
    dispatch({ type: 'ADD_ASSET', payload: asset });
  }, [state.userId, state.selectedPortfolioId]);

  const updateAsset = useCallback(async (id: string, name: string, symbol: string) => {
    if (!state.selectedPortfolioId) return;
    await firestoreService.updateAsset(state.userId, state.selectedPortfolioId, id, { name, symbol: symbol.toUpperCase() });
    const existing = state.assets.find(a => a.id === id);
    if (existing) {
      dispatch({ type: 'UPDATE_ASSET', payload: { ...existing, name, symbol: symbol.toUpperCase(), updatedAt: new Date() } });
    }
  }, [state.userId, state.selectedPortfolioId, state.assets]);

  const deleteAsset = useCallback(async (id: string) => {
    if (!state.selectedPortfolioId) return;
    await firestoreService.deleteAsset(state.userId, state.selectedPortfolioId, id);
    dispatch({ type: 'REMOVE_ASSET', payload: id });
  }, [state.userId, state.selectedPortfolioId]);

  const createTransaction = useCallback(async (data: Omit<Transaction, 'id' | 'portfolioId' | 'createdAt'>) => {
    if (!state.selectedPortfolioId) return;
    const tx = await firestoreService.createTransaction(state.userId, state.selectedPortfolioId, data);
    dispatch({ type: 'ADD_TRANSACTION', payload: tx });
  }, [state.userId, state.selectedPortfolioId]);

  const deleteTransaction = useCallback(async (id: string) => {
    if (!state.selectedPortfolioId) return;
    await firestoreService.deleteTransaction(state.userId, state.selectedPortfolioId, id);
    dispatch({ type: 'REMOVE_TRANSACTION', payload: id });
  }, [state.userId, state.selectedPortfolioId]);

  const setCostMethod = useCallback((method: CostMethod) => {
    dispatch({ type: 'SET_COST_METHOD', payload: method });
  }, []);

  const getPortfolioSummary = useCallback((): PortfolioSummary => {
    const assetPL: PLResult[] = state.assets.map(asset => {
      const txs = state.transactions.filter(t => t.assetId === asset.id);
      const currentPrice = state.prices[asset.symbol] ?? 0;
      return calculatePL(txs, currentPrice, asset.id, asset.symbol, asset.name, state.costMethod);
    });

    return {
      totalValue: assetPL.reduce((s, a) => s + a.currentValue, 0),
      totalCost: assetPL.reduce((s, a) => s + a.totalCost, 0),
      totalRealizedPL: assetPL.reduce((s, a) => s + a.realizedPL, 0),
      totalUnrealizedPL: assetPL.reduce((s, a) => s + a.unrealizedPL, 0),
      assets: assetPL,
    };
  }, [state.assets, state.transactions, state.prices, state.costMethod]);

  const refreshPrices = useCallback(async () => {
    const symbols = state.assets.map(a => a.symbol);
    if (symbols.length === 0) return;
    const prices = await getPrices(symbols);
    dispatch({ type: 'SET_PRICES', payload: prices });
  }, [state.assets]);

  return (
    <PortfolioContext.Provider value={{
      state,
      loadPortfolios,
      createPortfolio,
      updatePortfolio,
      deletePortfolio,
      selectPortfolio,
      loadPortfolioData,
      createAsset,
      updateAsset,
      deleteAsset,
      createTransaction,
      deleteTransaction,
      setCostMethod,
      getPortfolioSummary,
      refreshPrices,
    }}>
      {children}
    </PortfolioContext.Provider>
  );
}

// eslint-disable-next-line react-refresh/only-export-components
export function usePortfolio() {
  const ctx = useContext(PortfolioContext);
  if (!ctx) throw new Error('usePortfolio must be used within PortfolioProvider');
  return ctx;
}
