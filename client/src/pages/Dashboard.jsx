import { useEffect, useState } from "react";
import {
  ArrowDownLeft,
  ArrowRight,
  ArrowUpRight,
  CalendarDays,
  Plus,
  WalletCards,
} from "lucide-react";
import { Link } from "react-router-dom";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Line,
  LineChart,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import EmptyState, { TypeIcon } from "../components/EmptyState.jsx";
import TransactionForm from "../components/TransactionForm.jsx";
import { useToast } from "../context/ToastContext.jsx";
import api, { getErrorMessage } from "../services/api.js";
import { currency, formatDate } from "../utils/format.js";

const palette = [
  "var(--color-navy)",
  "var(--color-coral)",
  "var(--navy-muted)",
  "var(--coral-deep)",
  "var(--navy-soft)",
  "var(--color-coral)",
  "var(--color-navy)",
  "var(--coral-deep)",
  "var(--navy-muted)",
];
const moneyTooltip = (value) => currency(value);
const chartTooltipStyle = {
  backgroundColor: "var(--color-cream)",
  border: "1px solid var(--color-navy)",
  borderRadius: 6,
  color: "var(--color-navy)",
  fontSize: 12,
  boxShadow: "0 2px 8px color-mix(in srgb, var(--color-navy) 12%, transparent)",
};
const chartTooltipItemStyle = { color: "var(--color-navy)" };
const chartTooltipLabelStyle = {
  color: "var(--color-navy)",
  fontWeight: 600,
};

function Card({ icon: Icon, label, value, note, tone }) {
  return (
    <article className="summary-card">
      <div className="summary-card-top">
        <span className={`summary-icon ${tone}`}>
          <Icon size={18} />
        </span>
        <span className="summary-label">{label}</span>
      </div>
      <strong className="summary-value">{currency(value)}</strong>
      <span className="summary-note">{note}</span>
    </article>
  );
}

export default function Dashboard() {
  const [data, setData] = useState(null);
  const [monthly, setMonthly] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [saving, setSaving] = useState(false);
  const toast = useToast();

  async function loadDashboard() {
    setError("");
    try {
      const [summaryResult, monthlyResult, categoriesResult] =
        await Promise.all([
          api.get("/dashboard/summary"),
          api.get("/dashboard/monthly"),
          api.get("/dashboard/categories"),
        ]);
      setData(summaryResult.data);
      setMonthly(monthlyResult.data.monthly);
      setCategories(categoriesResult.data.categories);
    } catch (requestError) {
      setError(getErrorMessage(requestError));
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadDashboard();
  }, []);

  async function saveTransaction(values) {
    setSaving(true);
    try {
      await api.post("/transactions", values);
      toast("Transaction added. Your dashboard is up to date.");
      await loadDashboard();
    } catch (requestError) {
      const message = getErrorMessage(requestError);
      toast(message, "error");
      throw message;
    } finally {
      setSaving(false);
    }
  }

  if (loading)
    return (
      <div className="page-loader">
        <span className="spinner" />
        Getting your finances ready…
      </div>
    );
  if (error && !data)
    return (
      <div className="inline-error">
        <strong>We couldn’t load your dashboard.</strong>
        <p>{error}</p>
        <button className="button button-primary" onClick={loadDashboard}>
          Try again
        </button>
      </div>
    );

  return (
    <div className="page-stack">
      <section className="dashboard-welcome">
        <div>
          <span className="eyebrow">YOUR MONEY AT A GLANCE</span>
          <h1>A fresh look at your finances.</h1>
          <p>Small steps add up. Here’s where you’re at this month.</p>
        </div>
        <div className="welcome-actions">
          <span className="date-badge">
            <CalendarDays size={16} />{" "}
            {new Date().toLocaleString("en-US", {
              month: "long",
              year: "numeric",
            })}
          </span>
          <button
            className="button button-primary"
            onClick={() => setShowForm(true)}
          >
            <Plus size={18} /> Add transaction
          </button>
        </div>
      </section>
      {error && <div className="form-alert">{error}</div>}
      <section className="summary-grid">
        <Card
          icon={WalletCards}
          label="Total balance"
          value={data.balance}
          note="Across all your activity"
          tone="blue"
        />
        <Card
          icon={ArrowDownLeft}
          label="Income this month"
          value={data.monthlyIncome}
          note="Money coming in"
          tone="green"
        />
        <Card
          icon={ArrowUpRight}
          label="Spent this month"
          value={data.monthlyExpenses}
          note="Money going out"
          tone="rose"
        />
        <Card
          icon={CalendarDays}
          label="Monthly savings"
          value={data.monthlySavings}
          note="Income minus expenses"
          tone="violet"
        />
      </section>
      <section className="charts-grid">
        <article className="panel chart-panel chart-wide">
          <div className="panel-heading">
            <div>
              <h2>Money in, money out</h2>
              <p>Your monthly cash flow over the last six months</p>
            </div>
            <span className="chart-period">Last 6 months</span>
          </div>
          {monthly.some((item) => item.income || item.expenses) ? (
            <div className="chart-box">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={monthly}
                  margin={{ top: 8, right: 4, left: -18, bottom: 0 }}
                  barGap={5}
                >
                  <CartesianGrid stroke="var(--navy-faint)" vertical={false} />
                  <XAxis
                    dataKey="month"
                    axisLine={false}
                    tickLine={false}
                    tick={{ fill: "var(--color-navy)", fontSize: 11 }}
                    dy={9}
                  />
                  <YAxis
                    axisLine={false}
                    tickLine={false}
                    tick={{ fill: "var(--color-navy)", fontSize: 11 }}
                    tickFormatter={(value) =>
                      `₹${value >= 1000 ? `${value / 1000}k` : value}`
                    }
                  />
                  <Tooltip
                    formatter={moneyTooltip}
                    contentStyle={chartTooltipStyle}
                    itemStyle={chartTooltipItemStyle}
                    labelStyle={chartTooltipLabelStyle}
                  />
                  <Bar
                    dataKey="income"
                    name="Income"
                    fill="var(--color-navy)"
                    radius={[5, 5, 0, 0]}
                    maxBarSize={28}
                  />
                  <Bar
                    dataKey="expenses"
                    name="Expenses"
                    fill="var(--coral)"
                    radius={[5, 5, 0, 0]}
                    maxBarSize={28}
                  />
                </BarChart>
              </ResponsiveContainer>
            </div>
          ) : (
            <EmptyState
              title="Your cash flow will show up here"
              description="Add a few transactions to see your monthly trends."
            />
          )}
          <div className="chart-legend">
            <span>
              <i className="legend-green" /> Income
            </span>
            <span>
              <i className="legend-pink" /> Expenses
            </span>
          </div>
        </article>
        <article className="panel chart-panel">
          <div className="panel-heading">
            <div>
              <h2>Spending by category</h2>
              <p>Where your money went this month</p>
            </div>
          </div>
          {categories.length ? (
            <>
              <div className="donut-wrap">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={categories}
                      dataKey="amount"
                      nameKey="category"
                      innerRadius={62}
                      outerRadius={88}
                      paddingAngle={3}
                      stroke="none"
                    >
                      {categories.map((entry, index) => (
                        <Cell
                          key={entry.category}
                          fill={palette[index % palette.length]}
                        />
                      ))}
                    </Pie>
                    <Tooltip
                      formatter={moneyTooltip}
                      contentStyle={chartTooltipStyle}
                      itemStyle={chartTooltipItemStyle}
                      labelStyle={chartTooltipLabelStyle}
                    />
                  </PieChart>
                </ResponsiveContainer>
                <div className="donut-center">
                  <strong>
                    {currency(
                      categories.reduce((sum, item) => sum + item.amount, 0),
                      true,
                    )}
                  </strong>
                  <span>total spent</span>
                </div>
              </div>
              <div className="category-legend">
                {categories.slice(0, 5).map((item, index) => (
                  <div key={item.category}>
                    <span>
                      <i
                        style={{
                          backgroundColor: palette[index % palette.length],
                        }}
                      />
                      {item.category}
                    </span>
                    <strong>{currency(item.amount)}</strong>
                  </div>
                ))}
              </div>
            </>
          ) : (
            <EmptyState
              title="No expenses yet"
              description="Your category breakdown will appear after your first expense."
            />
          )}
        </article>
        <article className="panel chart-panel chart-wide trend-panel">
          <div className="panel-heading">
            <div>
              <h2>Your spending rhythm</h2>
              <p>Monthly income and expense trends</p>
            </div>
            <span className="trend-caption">
              <i /> Spending
            </span>
          </div>
          {monthly.some((item) => item.expenses) ? (
            <div className="chart-box chart-short">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart
                  data={monthly}
                  margin={{ top: 12, right: 8, left: -18, bottom: 0 }}
                >
                  <CartesianGrid stroke="var(--navy-faint)" vertical={false} />
                  <XAxis
                    dataKey="month"
                    axisLine={false}
                    tickLine={false}
                    tick={{ fill: "var(--color-navy)", fontSize: 11 }}
                    dy={9}
                  />
                  <YAxis
                    axisLine={false}
                    tickLine={false}
                    tick={{ fill: "var(--color-navy)", fontSize: 11 }}
                    tickFormatter={(value) =>
                      `₹${value >= 1000 ? `${value / 1000}k` : value}`
                    }
                  />
                  <Tooltip
                    formatter={moneyTooltip}
                    contentStyle={chartTooltipStyle}
                    itemStyle={chartTooltipItemStyle}
                    labelStyle={chartTooltipLabelStyle}
                  />
                  <Line
                    type="monotone"
                    dataKey="income"
                    name="Income"
                    stroke="var(--color-navy)"
                    strokeWidth={2.5}
                    dot={{ r: 3, fill: "var(--color-navy)", strokeWidth: 0 }}
                    activeDot={{ r: 5 }}
                  />
                  <Line
                    type="monotone"
                    dataKey="expenses"
                    name="Expenses"
                    stroke="var(--color-coral)"
                    strokeWidth={2.5}
                    dot={{ r: 3, fill: "var(--color-coral)", strokeWidth: 0 }}
                    activeDot={{ r: 5 }}
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>
          ) : (
            <EmptyState
              title="Your spending rhythm takes shape over time"
              description="Track activity to compare your income and spending month by month."
            />
          )}
        </article>
        <article className="panel recent-panel">
          <div className="panel-heading">
            <div>
              <h2>Recent activity</h2>
              <p>Your latest money moves</p>
            </div>
            <Link to="/app/transactions" className="text-link">
              View all <ArrowRight size={14} />
            </Link>
          </div>
          {data.recentTransactions.length ? (
            <div className="recent-list">
              {data.recentTransactions.map((transaction) => (
                <div className="recent-row" key={transaction._id}>
                  <TypeIcon type={transaction.type} />
                  <div className="recent-info">
                    <strong>{transaction.title}</strong>
                    <span>
                      {transaction.category} <i>·</i>{" "}
                      {formatDate(transaction.date)}
                    </span>
                  </div>
                  <strong className={`recent-amount ${transaction.type}`}>
                    {transaction.type === "income" ? "+" : "−"}
                    {currency(transaction.amount)}
                  </strong>
                </div>
              ))}
            </div>
          ) : (
            <EmptyState
              title="Your first step is a small one"
              description="Add a transaction to start understanding your money."
            />
          )}
        </article>
      </section>
      {showForm && (
        <TransactionForm
          onClose={() => setShowForm(false)}
          onSave={saveTransaction}
          saving={saving}
        />
      )}
    </div>
  );
}
