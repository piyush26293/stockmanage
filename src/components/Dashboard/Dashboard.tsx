import { usePortfolio } from '../../context/PortfolioContext';
import { SummaryCard } from './SummaryCard';
import { AssetList } from '../Asset/AssetList';

export function Dashboard() {
  const { getPortfolioSummary, state, setCostMethod, refreshPrices } = usePortfolio();
  const summary = getPortfolioSummary();

  return (
    <div className="dashboard">
      <div className="dashboard-header">
        <h2>Portfolio Overview</h2>
        <div className="dashboard-controls">
          <label htmlFor="cost-method">Cost Method:</label>
          <select
            id="cost-method"
            value={state.costMethod}
            onChange={(e) => setCostMethod(e.target.value as 'AVERAGE_COST' | 'FIFO')}
          >
            <option value="AVERAGE_COST">Average Cost</option>
            <option value="FIFO">FIFO</option>
          </select>
          <button onClick={refreshPrices} className="refresh-btn">↻ Refresh Prices</button>
        </div>
      </div>

      <div className="summary-cards">
        <SummaryCard label="Total Portfolio Value" value={summary.totalValue} />
        <SummaryCard label="Total Cost Basis" value={summary.totalCost} />
        <SummaryCard label="Realized P/L" value={summary.totalRealizedPL} />
        <SummaryCard label="Unrealized P/L" value={summary.totalUnrealizedPL} />
      </div>

      <AssetList assets={summary.assets} />
    </div>
  );
}
