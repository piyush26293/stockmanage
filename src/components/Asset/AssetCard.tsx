import { useState } from 'react';
import type { PLResult } from '../../types';
import { usePortfolio } from '../../context/PortfolioContext';
import { AssetDetail } from './AssetDetail';

interface Props {
  asset: PLResult;
}

export function AssetCard({ asset }: Props) {
  const { deleteAsset } = usePortfolio();
  const [expanded, setExpanded] = useState(false);

  const fmt = (n: number) =>
    new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(n);

  return (
    <div className="asset-card">
      <div className="asset-card-header" onClick={() => setExpanded(!expanded)}>
        <div className="asset-info">
          <span className="asset-symbol">{asset.symbol}</span>
          <span className="asset-name">{asset.name}</span>
        </div>
        <div className="asset-metrics">
          <span>Qty: {asset.totalQuantity.toFixed(4)}</span>
          <span>Avg Cost: {fmt(asset.averageCostBasis)}</span>
          <span>Current: {fmt(asset.currentPrice)}</span>
          <span>Value: {fmt(asset.currentValue)}</span>
          <span className={asset.unrealizedPL >= 0 ? 'positive' : 'negative'}>
            Unrealized: {fmt(asset.unrealizedPL)}
          </span>
          <span className={asset.realizedPL >= 0 ? 'positive' : 'negative'}>
            Realized: {fmt(asset.realizedPL)}
          </span>
        </div>
        <div className="asset-actions">
          <button
            onClick={(e) => { e.stopPropagation(); deleteAsset(asset.assetId); }}
            className="delete-btn"
            aria-label={`Delete ${asset.symbol}`}
          >
            🗑
          </button>
          <span>{expanded ? '▲' : '▼'}</span>
        </div>
      </div>

      {expanded && <AssetDetail asset={asset} />}
    </div>
  );
}
