import { useState } from 'react';
import { usePortfolio } from '../../context/PortfolioContext';

interface Props {
  assetId: string;
  symbol: string;
}

export function TransactionForm({ assetId, symbol }: Props) {
  const { createTransaction } = usePortfolio();
  const [type, setType] = useState<'buy' | 'sell'>('buy');
  const [quantity, setQuantity] = useState('');
  const [price, setPrice] = useState('');
  const [fee, setFee] = useState('0');
  const [date, setDate] = useState(new Date().toISOString().split('T')[0]);
  const [showForm, setShowForm] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    // Parse date without timezone shift
    const [year, month, day] = date.split('-').map(Number);
    const parsedDate = new Date(year, month - 1, day);
    await createTransaction({
      assetId,
      type,
      quantity: parseFloat(quantity),
      price: parseFloat(price),
      fee: parseFloat(fee) || 0,
      date: parsedDate,
    });
    setQuantity('');
    setPrice('');
    setFee('0');
    setShowForm(false);
  };

  return (
    <div className="transaction-form-wrapper">
      <button onClick={() => setShowForm(!showForm)} className="add-btn">
        {showForm ? 'Cancel' : `+ Add Transaction for ${symbol}`}
      </button>
      {showForm && (
        <form onSubmit={handleSubmit} className="transaction-form">
          <div className="form-row">
            <label>
              Type:
              <select value={type} onChange={(e) => setType(e.target.value as 'buy' | 'sell')}>
                <option value="buy">Buy</option>
                <option value="sell">Sell</option>
              </select>
            </label>
            <label>
              Date:
              <input type="date" value={date} onChange={(e) => setDate(e.target.value)} required />
            </label>
          </div>
          <div className="form-row">
            <label>
              Quantity:
              <input
                type="number"
                step="any"
                min="0"
                value={quantity}
                onChange={(e) => setQuantity(e.target.value)}
                placeholder="0.00"
                required
              />
            </label>
            <label>
              Price per unit ($):
              <input
                type="number"
                step="any"
                min="0"
                value={price}
                onChange={(e) => setPrice(e.target.value)}
                placeholder="0.00"
                required
              />
            </label>
            <label>
              Fee ($):
              <input
                type="number"
                step="any"
                min="0"
                value={fee}
                onChange={(e) => setFee(e.target.value)}
                placeholder="0.00"
              />
            </label>
          </div>
          <button type="submit">Add Transaction</button>
        </form>
      )}
    </div>
  );
}
