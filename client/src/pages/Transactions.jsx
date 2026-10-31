import { useEffect, useState } from 'react';
import { ArrowDownUp, Pencil, Plus, Search, SlidersHorizontal, Trash2 } from 'lucide-react';
import EmptyState, { TypeIcon } from '../components/EmptyState.jsx';
import TransactionForm from '../components/TransactionForm.jsx';
import { useToast } from '../context/ToastContext.jsx';
import api, { getErrorMessage } from '../services/api.js';
import { currency, expenseCategories, formatDate, incomeCategories } from '../utils/format.js';

export default function Transactions() {
  const [transactions, setTransactions] = useState([]);
  const [filters, setFilters] = useState({ search: '', type: '', category: '', startDate: '', endDate: '', sort: 'date_desc' });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [editing, setEditing] = useState(undefined);
  const [saving, setSaving] = useState(false);
  const toast = useToast();
  const categories = filters.type === 'income' ? incomeCategories : filters.type === 'expense' ? expenseCategories : [...new Set([...expenseCategories, ...incomeCategories])];

  async function loadTransactions() {
    setError('');
    try {
      const params = Object.fromEntries(Object.entries(filters).filter(([, value]) => value));
      const { data } = await api.get('/transactions', { params });
      setTransactions(data.transactions);
    } catch (requestError) {
      setError(getErrorMessage(requestError));
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    const timer = window.setTimeout(loadTransactions, filters.search ? 250 : 0);
    return () => window.clearTimeout(timer);
  }, [filters]);

  function updateFilter(field, value) {
    setFilters((current) => ({ ...current, [field]: value, ...(field === 'type' ? { category: '' } : {}) }));
  }

  async function saveTransaction(values) {
    setSaving(true);
    try {
      if (editing?._id) await api.put(`/transactions/${editing._id}`, values);
      else await api.post('/transactions', values);
      toast(editing?._id ? 'Your transaction has been updated.' : 'Transaction added.');
      setEditing(undefined);
      await loadTransactions();
    } catch (requestError) {
      const message = getErrorMessage(requestError);
      toast(message, 'error');
      throw message;
    } finally {
      setSaving(false);
    }
  }

  async function deleteTransaction(transaction) {
    if (!window.confirm(`Delete “${transaction.title}”? This can’t be undone.`)) return;
    try {
      await api.delete(`/transactions/${transaction._id}`);
      toast('Transaction deleted.');
      await loadTransactions();
    } catch (requestError) {
      toast(getErrorMessage(requestError), 'error');
    }
  }

  const total = transactions.reduce((sum, item) => sum + (item.type === 'income' ? item.amount : -item.amount), 0);

  return (
    <div className="page-stack">
      <section className="page-intro"><div><span className="eyebrow">THE DETAILS ADD UP</span><h1>Your transactions.</h1><p>Every little money move, all in one place.</p></div><button className="button button-primary" onClick={() => setEditing(null)}><Plus size={18} /> Add transaction</button></section>
      <section className="transaction-overview">
        <div><span>Showing</span><strong>{transactions.length} transaction{transactions.length === 1 ? '' : 's'}</strong></div>
        <span className="overview-divider" />
        <div><span>Net amount in view</span><strong className={total >= 0 ? 'amount-positive' : 'amount-negative'}>{total >= 0 ? '+' : '−'}{currency(Math.abs(total))}</strong></div>
        <div className="overview-decoration"><SlidersHorizontal size={17} /> Find exactly what you’re looking for</div>
      </section>
      <section className="panel transactions-panel">
        <div className="filter-toolbar">
          <label className="search-field"><Search size={17} /><input placeholder="Search transactions…" value={filters.search} onChange={(event) => updateFilter('search', event.target.value)} /></label>
          <select aria-label="Filter by transaction type" value={filters.type} onChange={(event) => updateFilter('type', event.target.value)}><option value="">All types</option><option value="income">Income</option><option value="expense">Expenses</option></select>
          <select aria-label="Filter by category" value={filters.category} onChange={(event) => updateFilter('category', event.target.value)}><option value="">All categories</option>{categories.map((category) => <option key={category}>{category}</option>)}</select>
          <select aria-label="Sort transactions" value={filters.sort} onChange={(event) => updateFilter('sort', event.target.value)}><option value="date_desc">Newest first</option><option value="date_asc">Oldest first</option><option value="amount_desc">Highest amount</option><option value="amount_asc">Lowest amount</option></select>
        </div>
        <div className="date-filter-row"><span><ArrowDownUp size={15} /> Date range</span><label>From<input type="date" value={filters.startDate} onChange={(event) => updateFilter('startDate', event.target.value)} /></label><label>To<input type="date" value={filters.endDate} onChange={(event) => updateFilter('endDate', event.target.value)} /></label>{(filters.search || filters.type || filters.category || filters.startDate || filters.endDate) && <button className="clear-filters" onClick={() => setFilters({ search: '', type: '', category: '', startDate: '', endDate: '', sort: 'date_desc' })}>Clear filters</button>}</div>
        {error && <div className="inline-error compact-error">{error}<button onClick={loadTransactions}>Try again</button></div>}
        {loading ? <div className="page-loader table-loader"><span className="spinner" />Finding your transactions…</div> : transactions.length ? (
          <div className="table-scroll"><table className="transactions-table"><thead><tr><th>TRANSACTION</th><th>CATEGORY</th><th>DATE</th><th>PAYMENT</th><th className="align-right">AMOUNT</th><th aria-label="Actions" /></tr></thead><tbody>{transactions.map((transaction) => <tr key={transaction._id}><td><div className="transaction-name"><TypeIcon type={transaction.type} /><div><strong>{transaction.title}</strong><small>{transaction.description || (transaction.type === 'income' ? 'Income' : 'Expense')}</small></div></div></td><td><span className="category-pill">{transaction.category}</span></td><td className="muted-cell">{formatDate(transaction.date)}</td><td className="muted-cell">{transaction.paymentMethod || '—'}</td><td className={`align-right table-amount ${transaction.type}`}>{transaction.type === 'income' ? '+' : '−'}{currency(transaction.amount)}</td><td><div className="row-actions"><button title="Edit transaction" aria-label={`Edit ${transaction.title}`} onClick={() => setEditing(transaction)}><Pencil size={15} /></button><button title="Delete transaction" aria-label={`Delete ${transaction.title}`} onClick={() => deleteTransaction(transaction)}><Trash2 size={15} /></button></div></td></tr>)}</tbody></table></div>
        ) : <EmptyState title={filters.search || filters.type || filters.category ? 'No transactions match these filters' : 'Nothing to see just yet'} description={filters.search || filters.type || filters.category ? 'Try another search or clear some filters.' : 'Add your first income or expense and your activity will start to appear here.'} />}
      </section>
      {editing !== undefined && <TransactionForm transaction={editing || undefined} onClose={() => setEditing(undefined)} onSave={saveTransaction} saving={saving} />}
    </div>
  );
}
