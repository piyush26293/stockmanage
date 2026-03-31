import { useState, useEffect } from 'react';
import { usePortfolio } from '../../context/PortfolioContext';
import { PortfolioCard } from './PortfolioCard';

export function PortfolioList() {
  const { state, loadPortfolios, createPortfolio } = usePortfolio();
  const [showForm, setShowForm] = useState(false);
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');

  useEffect(() => {
    loadPortfolios();
  }, [loadPortfolios]);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name) return;
    await createPortfolio(name, description);
    setName('');
    setDescription('');
    setShowForm(false);
  };

  return (
    <div className="portfolio-list">
      <div className="section-header">
        <h2>My Portfolios</h2>
        <button onClick={() => setShowForm(!showForm)} className="add-btn">
          {showForm ? 'Cancel' : '+ New Portfolio'}
        </button>
      </div>

      {showForm && (
        <form onSubmit={handleCreate} className="add-form">
          <input
            placeholder="Portfolio name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            required
          />
          <input
            placeholder="Description (optional)"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
          />
          <button type="submit">Create</button>
        </form>
      )}

      {state.portfolios.length === 0 ? (
        <p className="empty-state">No portfolios yet. Create your first one!</p>
      ) : (
        state.portfolios.map((p) => <PortfolioCard key={p.id} portfolio={p} />)
      )}
    </div>
  );
}
