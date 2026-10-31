import { ArrowDownLeft, ArrowUpRight, ReceiptText } from 'lucide-react';

export default function EmptyState({ title = 'Nothing here yet', description = 'Your activity will appear here when you add a transaction.' }) {
  return <div className="empty-state"><span className="empty-icon"><ReceiptText size={22} /></span><strong>{title}</strong><p>{description}</p></div>;
}

export function TypeIcon({ type }) {
  return <span className={`type-icon ${type === 'income' ? 'type-income' : 'type-expense'}`}>{type === 'income' ? <ArrowDownLeft size={17} /> : <ArrowUpRight size={17} />}</span>;
}
