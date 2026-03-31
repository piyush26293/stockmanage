import type { Transaction } from '../../types';
import { usePortfolio } from '../../context/PortfolioContext';

interface Props {
  transactions: Transaction[];
  assetSymbol: string;
}

export function TransactionList({ transactions, assetSymbol }: Props) {
  const { deleteTransaction } = usePortfolio();
  const fmt = (n: number) =>
    new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(n);

  if (transactions.length === 0) {
    return <p className="empty-state">No transactions for {assetSymbol}.</p>;
  }

  return (
    <div className="transaction-list">
      <h4>Transaction History — {assetSymbol}</h4>
      <table>
        <thead>
          <tr>
            <th>Date</th>
            <th>Type</th>
            <th>Qty</th>
            <th>Price</th>
            <th>Fee</th>
            <th>Total</th>
            <th></th>
          </tr>
        </thead>
        <tbody>
          {transactions.map((tx) => (
            <tr key={tx.id} className={`tx-row ${tx.type}`}>
              <td>{new Date(tx.date).toLocaleDateString()}</td>
              <td className={`tx-type ${tx.type}`}>{tx.type.toUpperCase()}</td>
              <td>{tx.quantity}</td>
              <td>{fmt(tx.price)}</td>
              <td>{fmt(tx.fee)}</td>
              <td>{fmt(tx.quantity * tx.price)}</td>
              <td>
                <button
                  onClick={() => deleteTransaction(tx.id)}
                  className="delete-btn"
                  aria-label="Delete transaction"
                >
                  🗑
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
