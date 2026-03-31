const CACHE_TTL_MS = 5 * 60 * 1000; // 5 minutes

interface CacheEntry {
  price: number;
  timestamp: number;
}

const priceCache = new Map<string, CacheEntry>();

export async function getCurrentPrice(symbol: string): Promise<number> {
  const cached = priceCache.get(symbol);
  if (cached && Date.now() - cached.timestamp < CACHE_TTL_MS) {
    return cached.price;
  }

  try {
    // Using Yahoo Finance API (unofficial public endpoint)
    const url = `https://query1.finance.yahoo.com/v8/finance/chart/${encodeURIComponent(symbol)}?interval=1d&range=1d`;
    const response = await fetch(url);
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    const data = await response.json();
    const price: number =
      data?.chart?.result?.[0]?.meta?.regularMarketPrice ?? 0;
    priceCache.set(symbol, { price, timestamp: Date.now() });
    return price;
  } catch (e) {
    console.warn(`Failed to fetch price for ${symbol}:`, e);
    return 0;
  }
}

export async function getPrices(symbols: string[]): Promise<Record<string, number>> {
  const results: Record<string, number> = {};
  await Promise.allSettled(
    symbols.map(async (s) => {
      results[s] = await getCurrentPrice(s);
    })
  );
  return results;
}
