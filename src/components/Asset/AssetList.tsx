import { useState } from 'react';
import type { PLResult } from '../../types';
import { AssetCard } from './AssetCard';
import { usePortfolio } from '../../context/PortfolioContext';

interface Props {
  assets: PLResult[];
}

export function AssetList({ assets }: Props) {
  const { createAsset } = usePortfolio();
  const [showForm, setShowForm] = useState(false);
  const [name, setName] = useState('');
  const [symbol, setSymbol] = useState('');

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name || !symbol) return;
    await createAsset(name, symbol);
    setName('');
    setSymbol('');
    setShowForm(false);
  };

  return (
    <div className="asset-list">
      <div className="section-header">
        <h3>Assets</h3>
        <button onClick={() => setShowForm(!showForm)} className="add-btn">
          {showForm ? 'Cancel' : '+ Add Asset'}
        </button>
      </div>

      {showForm && (
        <form onSubmit={handleAdd} className="add-form">
          <input
            placeholder="Asset name (e.g. Apple Inc.)"
            value={name}
            onChange={(e) => setName(e.target.value)}
            required
          />
          <input
            placeholder="Symbol (e.g. AAPL)"
            value={symbol}
            onChange={(e) => setSymbol(e.target.value)}
            required
          />
          <button type="submit">Add</button>
        </form>
      )}

      {assets.length === 0 ? (
        <p className="empty-state">No assets yet. Add your first asset above.</p>
      ) : (
        <div className="asset-cards">
          {assets.map((a) => (
            <AssetCard key={a.assetId} asset={a} />
          ))}
        </div>
      )}
    </div>
  );
}
