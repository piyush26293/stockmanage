import { usePortfolio } from '../../context/PortfolioContext';
import type { Portfolio } from '../../types';

interface Props {
  portfolio: Portfolio;
}

export function PortfolioCard({ portfolio }: Props) {
  const { selectPortfolio, deletePortfolio, state, loadPortfolioData } = usePortfolio();
  const isSelected = state.selectedPortfolioId === portfolio.id;

  const handleSelect = () => {
    if (isSelected) {
      selectPortfolio(null);
    } else {
      selectPortfolio(portfolio.id);
      loadPortfolioData(portfolio.id);
    }
  };

  return (
    <div className={`portfolio-card ${isSelected ? 'selected' : ''}`}>
      <div className="portfolio-card-header" onClick={handleSelect}>
        <div>
          <h3>{portfolio.name}</h3>
          {portfolio.description && <p>{portfolio.description}</p>}
          <small>Created: {new Date(portfolio.createdAt).toLocaleDateString()}</small>
        </div>
        <div className="portfolio-actions">
          <button
            onClick={(e) => { e.stopPropagation(); deletePortfolio(portfolio.id); }}
            className="delete-btn"
            aria-label={`Delete portfolio ${portfolio.name}`}
          >
            🗑
          </button>
          <span>{isSelected ? '▲' : '▼'}</span>
        </div>
      </div>
    </div>
  );
}
