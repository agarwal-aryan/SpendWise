import { useEffect, useState } from 'react';
import { X } from 'lucide-react';

const initialForm = {
  title: '',
  targetAmount: '',
  targetDate: '',
  description: '',
};

export default function GoalForm({ goal, onSave, onClose, saving }) {
  const [form, setForm] = useState(initialForm);
  const [error, setError] = useState('');

  useEffect(() => {
    setForm(goal ? {
      title: goal.title,
      targetAmount: String(goal.targetAmount),
      targetDate: goal.targetDate,
      description: goal.description || '',
    } : initialForm);
    setError('');
  }, [goal]);

  function update(field, value) {
    setForm((current) => ({ ...current, [field]: value }));
  }

  async function submit(event) {
    event.preventDefault();
    setError('');
    try {
      await onSave({
        ...form,
        title: form.title.trim(),
        targetAmount: Number(form.targetAmount),
      });
    } catch (saveError) {
      setError(saveError);
    }
  }

  return (
    <div className="modal-backdrop" role="presentation" onMouseDown={(event) => event.target === event.currentTarget && onClose()}>
      <section className="modal-card" role="dialog" aria-modal="true" aria-labelledby="goal-modal-title">
        <div className="modal-heading">
          <div>
            <span className="eyebrow">{goal ? 'KEEP YOUR PLAN CURRENT' : 'MAKE A PLAN FOR WHAT MATTERS'}</span>
            <h2 id="goal-modal-title">{goal ? 'Edit savings goal' : 'Create a savings goal'}</h2>
          </div>
          <button className="icon-button" onClick={onClose} aria-label="Close"><X size={19} /></button>
        </div>
        {error && <div className="form-alert" role="alert">{error}</div>}
        <form className="form-grid" onSubmit={submit}>
          <label className="field field-full">
            Goal title
            <input autoFocus maxLength="100" value={form.title} onChange={(event) => update('title', event.target.value)} placeholder="e.g. Emergency fund" required />
          </label>
          <label className="field">
            Target amount
            <input type="number" min="0.01" max="1000000000" step="0.01" value={form.targetAmount} onChange={(event) => update('targetAmount', event.target.value)} placeholder="0.00" required />
          </label>
          <label className="field">
            Target date
            <input type="date" value={form.targetDate} onChange={(event) => update('targetDate', event.target.value)} required />
          </label>
          <label className="field field-full">
            Description <span className="field-optional">(optional)</span>
            <input maxLength="500" value={form.description} onChange={(event) => update('description', event.target.value)} placeholder="What are you saving for?" />
          </label>
          <div className="form-actions field-full">
            <button type="button" className="button button-quiet" onClick={onClose}>Cancel</button>
            <button type="submit" className="button button-primary" disabled={saving}>{saving ? 'Saving…' : goal ? 'Save changes' : 'Create goal'}</button>
          </div>
        </form>
      </section>
    </div>
  );
}
