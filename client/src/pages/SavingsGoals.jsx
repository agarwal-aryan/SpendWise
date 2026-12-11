import { useEffect, useState } from 'react';
import { CalendarDays, History, Pencil, Plus, Target, Trash2 } from 'lucide-react';
import EmptyState from '../components/EmptyState.jsx';
import GoalForm from '../components/GoalForm.jsx';
import ContributionForm from '../components/ContributionForm.jsx';
import { useToast } from '../context/ToastContext.jsx';
import api, { getErrorMessage } from '../services/api.js';
import { currency, formatDate } from '../utils/format.js';

function GoalCard({ goal, onEdit, onDelete, onContribute, contributing, history, onToggleHistory }) {
  return (
    <article className="panel goal-card">
      <div className="goal-card-heading">
        <span className="goal-icon"><Target size={19} /></span>
        <div className="goal-card-title">
          <h2>{goal.title}</h2>
          <span><CalendarDays size={14} /> Target {formatDate(goal.targetDate)}</span>
        </div>
        <div className="goal-card-actions">
          <button className="goal-icon-button" onClick={() => onEdit(goal)} aria-label={`Edit ${goal.title}`} title="Edit goal"><Pencil size={16} /></button>
          <button className="goal-icon-button goal-delete-button" onClick={() => onDelete(goal)} aria-label={`Delete ${goal.title}`} title="Delete goal"><Trash2 size={16} /></button>
        </div>
      </div>
      {goal.description && <p className="goal-description">{goal.description}</p>}
      <div className="goal-amounts">
        <div><span>Saved so far</span><strong>{currency(goal.savedAmount)}</strong></div>
        <div><span>Target</span><strong>{currency(goal.targetAmount)}</strong></div>
        <div><span>Remaining</span><strong>{currency(goal.remainingAmount)}</strong></div>
      </div>
      <div
        className="progress-track goal-progress-track"
        role="progressbar"
        aria-label={`${goal.title} progress`}
        aria-valuenow={Math.round(goal.progressPercent)}
        aria-valuemin="0"
        aria-valuemax="100"
      >
        <span style={{ width: `${goal.progressPercent}%` }} />
      </div>
      <div className="goal-progress-caption">
        <span>{Math.round(goal.progressPercent)}% saved</span>
        <strong>{goal.isComplete ? 'Goal reached' : 'Keep going'}</strong>
      </div>
      <div className="goal-card-footer">
        <button className="button button-quiet goal-history-toggle" onClick={() => onToggleHistory(goal)}>
          <History size={16} /> {history?.goalId === goal._id ? 'Hide history' : 'Contribution history'}
        </button>
        <button
          className="button goal-contribute-button"
          onClick={() => onContribute(goal)}
          disabled={contributing === 'saving'}
        >
          <Plus size={16} /> {contributing === 'saving' ? 'Adding…' : 'Contribute'}
        </button>
      </div>
      {contributing && (
        <ContributionForm
          key={goal._id}
          onContribute={(amount, requestId) => onContribute(goal, amount, requestId)}
          saving={contributing === 'saving'}
        />
      )}
      {history?.goalId === goal._id && (
        <div className="goal-history">
          <h3>Contributions</h3>
          {history.loading ? (
            <div className="goal-history-loading"><span className="spinner" /> Loading contribution history…</div>
          ) : history.error ? (
            <div className="inline-error compact-error">{history.error}</div>
          ) : history.contributions.length ? (
            <ul>
              {history.contributions.map((item) => (
                <li key={item.requestId}>
                  <span>{formatDate(item.contributedAt)}</span>
                  <strong>{currency(item.amount)}</strong>
                </li>
              ))}
            </ul>
          ) : (
            <p>No contributions yet. Your first contribution will appear here.</p>
          )}
        </div>
      )}
    </article>
  );
}

export default function SavingsGoals() {
  const [goals, setGoals] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [editing, setEditing] = useState(undefined);
  const [savingGoal, setSavingGoal] = useState(false);
  const [contributingId, setContributingId] = useState(null);
  const [savingContribution, setSavingContribution] = useState(false);
  const [history, setHistory] = useState(null);
  const [confirmingDelete, setConfirmingDelete] = useState(null);
  const toast = useToast();

  async function loadGoals() {
    setError('');
    try {
      const { data } = await api.get('/goals');
      setGoals(data.goals);
      return true;
    } catch (requestError) {
      setError(getErrorMessage(requestError));
      return false;
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadGoals();
  }, []);

  async function saveGoal(values) {
    setSavingGoal(true);
    try {
      if (editing?._id) await api.put(`/goals/${editing._id}`, values);
      else await api.post('/goals', values);
      toast(editing?._id ? 'Your savings goal has been updated.' : 'Savings goal created.');
      setEditing(undefined);
      await loadGoals();
    } catch (requestError) {
      const message = getErrorMessage(requestError);
      toast(message, 'error');
      throw message;
    } finally {
      setSavingGoal(false);
    }
  }

  async function deleteGoal(goal) {
    setConfirmingDelete(goal);
  }

  async function confirmDeleteGoal() {
    const goal = confirmingDelete;
    if (!goal) return;
    try {
      await api.delete(`/goals/${goal._id}`);
      toast('Savings goal deleted.');
      if (history?.goalId === goal._id) setHistory(null);
      setConfirmingDelete(null);
      await loadGoals();
    } catch (requestError) {
      toast(getErrorMessage(requestError), 'error');
    }
  }

  async function contribute(goal, amount, requestId) {
    if (amount === undefined) {
      setContributingId((current) => current === goal._id ? null : goal._id);
      return;
    }
    setSavingContribution(true);
    try {
      await api.post(`/goals/${goal._id}/contributions`, { amount }, {
        headers: { 'Idempotency-Key': requestId },
      });
      toast('Contribution added to your savings goal.');
      await loadGoals();
      if (history?.goalId === goal._id) await loadHistory(goal);
    } catch (requestError) {
      const message = getErrorMessage(requestError);
      toast(message, 'error');
      throw message;
    } finally {
      setSavingContribution(false);
    }
  }

  async function loadHistory(goal) {
    setHistory({ goalId: goal._id, loading: true, contributions: [] });
    try {
      const { data } = await api.get(`/goals/${goal._id}`);
      setHistory({
        goalId: goal._id,
        loading: false,
        contributions: data.goal.contributions,
      });
    } catch (requestError) {
      setHistory({
        goalId: goal._id,
        loading: false,
        contributions: [],
        error: getErrorMessage(requestError),
      });
    }
  }

  async function toggleHistory(goal) {
    if (history?.goalId === goal._id) {
      setHistory(null);
      return;
    }
    await loadHistory(goal);
  }

  if (loading) {
    return <div className="page-loader"><span className="spinner" />Getting your savings goals…</div>;
  }

  return (
    <div className="page-stack">
      <section className="page-intro">
        <div>
          <span className="eyebrow">A LITTLE CLOSER, EVERY DAY</span>
          <h1>Save for what matters.</h1>
          <p>Set a target, add money when you choose, and see your progress grow.</p>
        </div>
        <button className="button button-primary" onClick={() => setEditing(null)}><Plus size={18} /> New goal</button>
      </section>
      {error && <div className="inline-error" role="alert">{error}<button className="button button-primary" onClick={loadGoals}>Try again</button></div>}
      {goals.length ? (
        <section className="goals-grid" aria-label="Your savings goals">
          {goals.map((goal) => (
            <GoalCard
              key={goal._id}
              goal={goal}
              onEdit={setEditing}
              onDelete={deleteGoal}
              onContribute={contribute}
              contributing={contributingId === goal._id ? savingContribution ? 'saving' : 'open' : false}
              history={history}
              onToggleHistory={toggleHistory}
            />
          ))}
        </section>
      ) : !error ? (
        <section className="panel goals-empty">
          <EmptyState
            title="Your next big thing starts with a goal"
            description="Create a savings goal and add contributions whenever you’re ready. Your goals stay separate from your transactions and budgets."
          />
          <button className="button button-primary" onClick={() => setEditing(null)}><Plus size={17} /> Create your first goal</button>
        </section>
      ) : null}
      {editing !== undefined && (
        <GoalForm
          goal={editing || undefined}
          onSave={saveGoal}
          onClose={() => setEditing(undefined)}
          saving={savingGoal}
        />
      )}
      {confirmingDelete && (
        <div className="modal-backdrop" role="presentation" onMouseDown={(event) => event.target === event.currentTarget && setConfirmingDelete(null)}>
          <section className="modal-card goal-delete-dialog" role="alertdialog" aria-modal="true" aria-labelledby="delete-goal-title" aria-describedby="delete-goal-description">
            <span className="goal-delete-mark"><Trash2 size={20} /></span>
            <span className="eyebrow">A MOMENT BEFORE YOU GO</span>
            <h2 id="delete-goal-title">Delete this savings goal?</h2>
            <p id="delete-goal-description">
              “{confirmingDelete.title}” and its contribution history will be permanently deleted. This won’t change your transactions or budgets.
            </p>
            <div className="form-actions">
              <button type="button" className="button button-quiet" onClick={() => setConfirmingDelete(null)}>Keep goal</button>
              <button type="button" className="button button-danger-quiet" onClick={confirmDeleteGoal}>Delete goal</button>
            </div>
          </section>
        </div>
      )}
    </div>
  );
}
