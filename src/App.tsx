import { PortfolioList } from './components/Portfolio/PortfolioList';
import { Dashboard } from './components/Dashboard/Dashboard';
import { usePortfolio } from './context/PortfolioContext';
import { LoadingSpinner } from './components/Common/LoadingSpinner';
import { ErrorMessage } from './components/Common/ErrorMessage';

function AppContent() {
  const { state } = usePortfolio();

  return (
    <div className="app">
      <header className="app-header">
        <h1>📈 StockManage</h1>
        <p>Investment Portfolio Manager</p>
      </header>
      <main className="app-main">
        {state.loading && <LoadingSpinner />}
        {state.error && <ErrorMessage message={state.error} />}
        <PortfolioList />
        {state.selectedPortfolioId && <Dashboard />}
      </main>
    </div>
  );
}

export default function App() {
  return <AppContent />;
}
