import { useEffect, useState } from 'react';
import { X } from 'lucide-react';
import { expenseCategories, incomeCategories, localDateValue } from '../utils/format.js';

const blankTransaction = () => ({
  title: '',
  amount: '',
  type: 'expense',
  category: 'Food',
  date: localDateValue(),
  description: '',
  paymentMethod: '',
});

export default function TransactionForm({ transaction, onClose, onSave, saving }) {
  const [form, setForm] = useState(blankTransaction);
  const [error, setError] = useState('');
  const categories = form.type === 'income' ? incomeCategories : expenseCategories;

  useEffect(() => {
    if (!transaction) return;
    setForm({
      ...transaction,
      date: typeof transaction.date === 'string' ? transaction.date.slice(0, 10) : localDateValue(new Date(transaction.date)),
      amount: String(transaction.amount),
    });
  }, [transaction]);

  function update(field, value) {
    setForm((current) => ({
      ...current,
      [field]: value,
      ...(field === 'type' ? { category: value === 'income' ? 'Salary' : 'Food' } : {}),
    }));
  }

  async function submit(event) {
    event.preventDefault();
    setError('');
    if (!form.title.trim() || !form.amount || Number(form.amount) <= 0 || !form.date) {
      setError('Add a title, a positive amount, and a date.');
      return;
    }
    try {
      await onSave({ ...form, title: form.title.trim(), amount: Number(form.amount) });
      onClose();
    } catch (saveError) {
      setError(saveError);
    }
  }

  return (
    <div className="modal-backdrop" role="presentation" onMouseDown={(event) => event.target === event.currentTarget && onClose()}>
      <section className="modal-card" role="dialog" aria-modal="true" aria-labelledby="transaction-modal-title">
        <div className="modal-heading">
          <div><span className="eyebrow">{transaction ? 'KEEP IT UP TO DATE' : 'MAKE EVERY DOLLAR COUNT'}</span><h2 id="transaction-modal-title">{transaction ? 'Edit transaction' : 'Add transaction'}</h2></div>
          <button className="icon-button" onClick={onClose} aria-label="Close"><X size={19} /></button>
        </div>
        {error && <div className="form-alert">{error}</div>}
        <form className="form-grid" onSubmit={submit}>
          <label className="field field-full">Transaction name<input autoFocus maxLength="100" value={form.title} onChange={(event) => update('title', event.target.value)} placeholder="e.g. Weekly groceries" required /></label>
          <label className="field">Amount<input type="number" min="0.01" step="0.01" value={form.amount} onChange={(event) => update('amount', event.target.value)} placeholder="0.00" required /></label>
          <label className="field">Type<select value={form.type} onChange={(event) => update('type', event.target.value)}><option value="expense">Expense</option><option value="income">Income</option></select></label>
          <label className="field">Category<select value={form.category} onChange={(event) => update('category', event.target.value)}>{categories.map((category) => <option key={category}>{category}</option>)}</select></label>
          <label className="field">Date<input type="date" value={form.date} onChange={(event) => update('date', event.target.value)} required /></label>
          <label className="field">Payment method <span className="field-optional">(optional)</span><input maxLength="40" value={form.paymentMethod} onChange={(event) => update('paymentMethod', event.target.value)} placeholder="e.g. Credit card" /></label>
          <label className="field">Description <span className="field-optional">(optional)</span><input maxLength="500" value={form.description} onChange={(event) => update('description', event.target.value)} placeholder="Add a note" /></label>
          <div className="form-actions field-full"><button type="button" className="button button-quiet" onClick={onClose}>Cancel</button><button type="submit" className="button button-primary" disabled={saving}>{saving ? 'Saving…' : transaction ? 'Save changes' : 'Add transaction'}</button></div>
        </form>
      </section>
    </div>
  );
}
