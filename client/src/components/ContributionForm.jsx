import { useState } from 'react';
import { ArrowRight } from 'lucide-react';

export default function ContributionForm({ onContribute, saving }) {
  const [amount, setAmount] = useState('');
  const [requestId, setRequestId] = useState(null);
  const [error, setError] = useState('');

  async function submit(event) {
    event.preventDefault();
    setError('');
    const idempotencyKey = requestId || crypto.randomUUID();
    setRequestId(idempotencyKey);
    try {
      await onContribute(Number(amount), idempotencyKey);
      setAmount('');
      setRequestId(null);
    } catch (requestError) {
      setError(requestError);
    }
  }

  return (
    <form className="goal-contribution-form" onSubmit={submit}>
      <label className="field">
        Add a contribution
        <input
          type="number"
          min="0.01"
          max="1000000000"
          step="0.01"
          value={amount}
          onChange={(event) => setAmount(event.target.value)}
          placeholder="Amount in INR"
          disabled={Boolean(requestId) || saving}
          required
        />
      </label>
      <button className="button button-primary" type="submit" disabled={saving || !amount}>
        {saving ? 'Adding…' : requestId ? 'Retry contribution' : 'Add money'} <ArrowRight size={15} />
      </button>
      {error && <div className="form-alert goal-form-error" role="alert">{error}</div>}
      {requestId && <small className="goal-retry-note">Retrying this request will not add the contribution twice.</small>}
    </form>
  );
}
