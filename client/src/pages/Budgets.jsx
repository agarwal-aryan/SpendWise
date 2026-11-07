import { useEffect, useState } from "react";
import {
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  IndianRupee,
  Plus,
  Target,
  Trash2,
} from "lucide-react";
import EmptyState from "../components/EmptyState.jsx";
import { useToast } from "../context/ToastContext.jsx";
import api, { getErrorMessage } from "../services/api.js";
import { currency, expenseCategories } from "../utils/format.js";

const now = new Date();
const emptyForm = () => ({
  month: now.getMonth() + 1,
  year: now.getFullYear(),
  totalBudget: "",
  categoryBudgets: [],
});

export default function Budgets() {
  const [budgets, setBudgets] = useState([]);
  const [form, setForm] = useState(emptyForm);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const toast = useToast();
  const current = budgets.find(
    (budget) =>
      budget.month === Number(form.month) && budget.year === Number(form.year),
  );

  async function loadBudgets() {
    try {
      const { data } = await api.get("/budgets");
      setBudgets(data.budgets);
      const active = data.budgets.find(
        (budget) =>
          budget.month === now.getMonth() + 1 &&
          budget.year === now.getFullYear(),
      );
      if (active)
        setForm({
          month: active.month,
          year: active.year,
          totalBudget: String(active.totalBudget),
          categoryBudgets: active.categoryBudgets.map(
            ({ category, limit }) => ({ category, limit: String(limit) }),
          ),
        });
      else setForm(emptyForm());
    } catch (requestError) {
      setError(getErrorMessage(requestError));
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadBudgets();
  }, []);

  function setCategory(category, limit) {
    setForm((currentForm) => {
      const existing = currentForm.categoryBudgets.filter(
        (item) => item.category !== category,
      );
      return {
        ...currentForm,
        categoryBudgets:
          limit === "" ? existing : [...existing, { category, limit }],
      };
    });
  }

  async function saveBudget(event) {
    event.preventDefault();
    setError("");
    if (!form.totalBudget || Number(form.totalBudget) <= 0) {
      setError("Set a total monthly budget greater than zero.");
      return;
    }
    setSaving(true);
    try {
      const payload = {
        ...form,
        month: Number(form.month),
        year: Number(form.year),
        totalBudget: Number(form.totalBudget),
        categoryBudgets: form.categoryBudgets
          .filter((item) => item.limit !== "" && Number(item.limit) >= 0)
          .map((item) => ({
            category: item.category,
            limit: Number(item.limit),
          })),
      };
      await api.post("/budgets", payload);
      toast("Your monthly budget is saved.");
      await loadBudgets();
    } catch (requestError) {
      setError(getErrorMessage(requestError));
      toast(getErrorMessage(requestError), "error");
    } finally {
      setSaving(false);
    }
  }

  async function deleteBudget(budget) {
    if (
      !window.confirm(
        "Delete this monthly budget? This won’t affect your transactions.",
      )
    )
      return;
    try {
      await api.delete(`/budgets/${budget._id}`);
      toast("Budget deleted.");
      await loadBudgets();
    } catch (requestError) {
      toast(getErrorMessage(requestError), "error");
    }
  }

  const spent = current?.spent || 0;
  const percent = current?.totalBudget
    ? Math.min((spent / current.totalBudget) * 100, 100)
    : 0;
  const warning = percent >= 90;

  if (loading)
    return (
      <div className="page-loader">
        <span className="spinner" />
        Getting your budgets…
      </div>
    );
  return (
    <div className="page-stack">
      <section className="page-intro">
        <div>
          <span className="eyebrow">A PLAN THAT FEELS LIKE YOU</span>
          <h1>Give your money a little direction.</h1>
          <p>Build a spending plan that leaves room for real life.</p>
        </div>
      </section>
      {error && <div className="form-alert">{error}</div>}
      <div className="budget-layout">
        <section className="panel budget-editor">
          <div className="panel-heading">
            <div>
              <span className="section-icon">
                <Target size={18} />
              </span>
              <h2>Monthly spending plan</h2>
              <p>Pick a month and decide what feels right for you.</p>
            </div>
          </div>
          <form onSubmit={saveBudget}>
            <div className="budget-month-fields">
              <label className="field">
                Month
                <select
                  value={form.month}
                  onChange={(event) =>
                    setForm((value) => ({
                      ...value,
                      month: Number(event.target.value),
                    }))
                  }
                >
                  {Array.from({ length: 12 }, (_v, index) => (
                    <option value={index + 1} key={index}>
                      {new Date(2024, index, 1).toLocaleString("en-US", {
                        month: "long",
                      })}
                    </option>
                  ))}
                </select>
              </label>
              <label className="field">
                Year
                <select
                  value={form.year}
                  onChange={(event) =>
                    setForm((value) => ({
                      ...value,
                      year: Number(event.target.value),
                    }))
                  }
                >
                  {[
                    now.getFullYear() - 1,
                    now.getFullYear(),
                    now.getFullYear() + 1,
                  ].map((year) => (
                    <option key={year}>{year}</option>
                  ))}
                </select>
              </label>
            </div>
            <label className="field budget-total-field">
              Total monthly budget
              <div className="currency-input">
                <span>₹</span>
                <input
                  type="number"
                  min="0.01"
                  step="0.01"
                  placeholder="25,000.00"
                  value={form.totalBudget}
                  onChange={(event) =>
                    setForm((value) => ({
                      ...value,
                      totalBudget: event.target.value,
                    }))
                  }
                />
              </div>
            </label>
            <div className="category-limits-heading">
              <div>
                <strong>Category limits</strong>
                <span>
                  Optional — add a target to the categories that matter.
                </span>
              </div>
              <span className="optional-tag">OPTIONAL</span>
            </div>
            <div className="category-limits">
              {expenseCategories.map((category) => {
                const value =
                  form.categoryBudgets.find(
                    (item) => item.category === category,
                  )?.limit || "";
                return (
                  <label className="category-limit-row" key={category}>
                    <span>{category}</span>
                    <div className="currency-input small-currency">
                      <span>₹</span>
                      <input
                        type="number"
                        min="0"
                        step="0.01"
                        placeholder="No limit"
                        value={value}
                        onChange={(event) =>
                          setCategory(category, event.target.value)
                        }
                        aria-label={`${category} monthly limit`}
                      />
                    </div>
                  </label>
                );
              })}
            </div>
            <button
              type="submit"
              className="button button-primary button-full budget-save"
              disabled={saving}
            >
              {saving
                ? "Saving your plan…"
                : current
                  ? "Update monthly plan"
                  : "Save monthly plan"}{" "}
              <ArrowRight size={16} />
            </button>
          </form>
        </section>
        <div className="budget-right-column">
          <section className="budget-progress-card">
            <div className="budget-progress-top">
              <span className="summary-icon violet">
                <IndianRupee size={19} />
              </span>
              <span className="progress-month">
                {new Date(
                  Number(form.year),
                  Number(form.month) - 1,
                  1,
                ).toLocaleString("en-US", { month: "long", year: "numeric" })}
              </span>
            </div>
            {current ? (
              <>
                <div className="budget-progress-title">
                  <span>Spent so far</span>
                  <strong>
                    {currency(spent)}{" "}
                    <small>of {currency(current.totalBudget)}</small>
                  </strong>
                </div>
                <div className="progress-track">
                  <span
                    className={warning ? "progress-warning" : ""}
                    style={{ width: `${percent}%` }}
                  />
                </div>
                <div className="budget-progress-footer">
                  <span>{Math.round(percent)}% used</span>
                  <strong
                    className={current.remaining < 0 ? "amount-negative" : ""}
                  >
                    {currency(Math.max(current.remaining, 0))} left
                  </strong>
                </div>
                <div
                  className={`budget-message ${warning ? "budget-message-warning" : ""}`}
                >
                  {warning ? (
                    <AlertTriangle size={16} />
                  ) : (
                    <CheckCircle2 size={16} />
                  )}
                  {current.remaining < 0
                    ? `You’re ${currency(Math.abs(current.remaining))} over this month’s plan.`
                    : warning
                      ? "You’re getting close to your monthly limit."
                      : "You’re on track. Keep that good feeling going."}
                </div>
              </>
            ) : (
              <div className="no-budget">
                <span className="empty-icon">
                  <Target size={22} />
                </span>
                <strong>Start with a number that feels doable.</strong>
                <p>Set a monthly budget to see how your spending adds up.</p>
              </div>
            )}
          </section>
          <section className="panel category-progress-panel">
            <div className="panel-heading">
              <div>
                <h2>Category check-in</h2>
                <p>Your progress on individual spending limits</p>
              </div>
            </div>
            {current?.categoryBudgets?.length ? (
              <div className="category-progress-list">
                {current.categoryBudgets.map((item) => {
                  const rate =
                    item.limit > 0
                      ? Math.min((item.spent / item.limit) * 100, 100)
                      : item.spent > 0
                        ? 100
                        : 0;
                  return (
                    <div className="category-progress-item" key={item.category}>
                      <div className="category-progress-title">
                        <strong>{item.category}</strong>
                        <span>
                          {currency(item.spent)} <i>of</i>{" "}
                          {currency(item.limit)}
                        </span>
                      </div>
                      <div className="progress-track thin-track">
                        <span
                          className={rate >= 90 ? "progress-warning" : ""}
                          style={{ width: `${rate}%` }}
                        />
                      </div>
                      <div className="category-progress-foot">
                        <span>{Math.round(rate)}% used</span>
                        <span
                          className={
                            item.remaining < 0 ? "amount-negative" : ""
                          }
                        >
                          {item.remaining < 0
                            ? `${currency(Math.abs(item.remaining))} over`
                            : `${currency(item.remaining)} left`}
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>
            ) : (
              <EmptyState
                title="Your categories are ready when you are"
                description="Add optional category limits to keep an eye on the things you care about."
              />
            )}
          </section>
        </div>
      </div>
      {budgets.length > 0 && (
        <section className="panel budget-history">
          <div className="panel-heading">
            <div>
              <h2>Past plans</h2>
              <p>Your recent monthly budgets</p>
            </div>
          </div>
          <div className="budget-history-list">
            {budgets.map((budget) => (
              <div className="budget-history-row" key={budget._id}>
                <span className="history-month">
                  {new Date(budget.year, budget.month - 1, 1).toLocaleString(
                    "en-US",
                    { month: "short", year: "numeric" },
                  )}
                </span>
                <span className="history-track">
                  <i
                    style={{
                      width: `${Math.min((budget.spent / (budget.totalBudget || 1)) * 100, 100)}%`,
                    }}
                  />
                </span>
                <span className="history-spent">
                  {currency(budget.spent)}{" "}
                  <i>/ {currency(budget.totalBudget)}</i>
                </span>
                <button
                  className="history-delete"
                  aria-label={`Delete ${new Date(budget.year, budget.month - 1, 1).toLocaleString("en-US", { month: "long" })} budget`}
                  onClick={() => deleteBudget(budget)}
                >
                  <Trash2 size={15} />
                </button>
              </div>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
