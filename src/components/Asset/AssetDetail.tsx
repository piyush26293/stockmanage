import type { PLResult } from '../../types';
import { TransactionList } from '../Transaction/TransactionList';
import { TransactionForm } from '../Transaction/TransactionForm';

interface Props {
  asset: PLResult;
}

export function AssetDetail({ asset }: Props) {
  return (
    <div className="asset-detail">
      <TransactionForm assetId={asset.assetId} symbol={asset.symbol} />
      <TransactionList transactions={asset.transactions} assetSymbol={asset.symbol} />
    </div>
  );
}
