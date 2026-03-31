interface Props {
  label: string;
  value: number;
  colorClass?: string;
}

export function SummaryCard({ label, value, colorClass }: Props) {
  const formatted = new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    minimumFractionDigits: 2,
  }).format(value);

  return (
    <div className={`summary-card ${colorClass ?? ''}`}>
      <span className="summary-label">{label}</span>
      <span className={`summary-value ${value >= 0 ? 'positive' : 'negative'}`}>{formatted}</span>
    </div>
  );
}
