import {
  ArrowRight,
  ArrowUpRight,
  BarChart3,
  Check,
  ChevronRight,
  IndianRupee,
  ShieldCheck,
  Sparkles,
  Wallet,
} from "lucide-react";
import { Link } from "react-router-dom";

const benefits = [
  {
    icon: BarChart3,
    title: "See the bigger picture",
    copy: "Beautiful, real-time insights that make your money easier to understand.",
  },
  {
    icon: Wallet,
    title: "Spend with intention",
    copy: "Set monthly budgets, keep an eye on progress, and stay in control.",
  },
  {
    icon: ShieldCheck,
    title: "Made for your peace of mind",
    copy: "Your personal financial records stay private to your account.",
  },
];

export default function Landing() {
  return (
    <div className="landing">
      <header className="landing-nav">
        <Link className="brand" to="/">
          <span className="brand-mark">
            <BarChart3 size={21} strokeWidth={2.5} />
          </span>
          <span>
            spend<span className="brand-light">wise</span>
          </span>
        </Link>
        <nav className="landing-links">
          <a href="#features">Why SpendWise</a>
          <a href="#how-it-works">How it works</a>
        </nav>
        <div className="landing-actions">
          <Link className="button button-quiet" to="/login">
            Log in
          </Link>
          <Link className="button button-primary nav-cta" to="/register">
            Get started <ArrowRight size={16} />
          </Link>
        </div>
      </header>
      <main>
        <section className="hero-section">
          <div className="hero-copy">
            <div className="hero-kicker">
              <Sparkles size={14} /> A clearer view of your money
            </div>
            <h1>
              Money feels better
              <br />
              when it makes <span>sense.</span>
            </h1>
            <p className="hero-description">
              A thoughtful little space for your everyday finances. Know what
              comes in, where it goes, and what you can do next.
            </p>
            <div className="hero-actions">
              <Link
                className="button button-primary button-large"
                to="/register"
              >
                Start your free account <ArrowRight size={18} />
              </Link>
              <span className="hero-note">
                <Check size={15} /> Free to use · Takes a minute
              </span>
            </div>
            <div className="hero-proof">
              <div className="proof-avatars">
                <span>J</span>
                <span>M</span>
                <span>A</span>
                <span>+</span>
              </div>
              <div>
                <strong>Your money, your rules.</strong>
                <small>Simple tools. No noise.</small>
              </div>
            </div>
          </div>
          <div
            className="hero-art"
            aria-label="Preview of the SpendWise financial dashboard"
          >
            <div className="art-glow" />
            <div className="preview-window">
              <div className="preview-top">
                <div className="preview-brand">
                  <span className="brand-mark">
                    <BarChart3 size={16} />
                  </span>
                  <strong>spendwise</strong>
                </div>
                <span className="preview-avatar">A</span>
              </div>
              <div className="preview-greeting">
                <div>
                  <small>MONDAY, OCTOBER 19</small>
                  <h3>
                    Good morning, Alex{" "}
                    <span>
                      <Sparkles size={10} />
                    </span>
                  </h3>
                  <p>Here’s how your money is looking.</p>
                </div>
                <button aria-label="Add transaction">+</button>
              </div>
              <div className="preview-stats">
                <div className="preview-stat balance-stat">
                  <span>Total balance</span>
                  <strong>
                    ₹1,28,400<span>.50</span>
                  </strong>
                  <small>
                    <i>↗ 8.2%</i> vs. last month
                  </small>
                  <div className="mini-chart">
                    <svg viewBox="0 0 280 56" preserveAspectRatio="none">
                      <path
                        d="M0 43 C18 38 22 42 39 29 S64 38 82 22 S103 31 126 19 S148 33 170 17 S192 25 209 13 S235 19 251 8 S267 15 280 3"
                        fill="none"
                        stroke="#61D7A4"
                        strokeWidth="2.5"
                      />
                      <path
                        d="M0 43 C18 38 22 42 39 29 S64 38 82 22 S103 31 126 19 S148 33 170 17 S192 25 209 13 S235 19 251 8 S267 15 280 3 L280 56 L0 56Z"
                        fill="url(#chartFill)"
                      />
                      <defs>
                        <linearGradient
                          id="chartFill"
                          x1="0"
                          x2="0"
                          y1="0"
                          y2="1"
                        >
                          <stop
                            offset="0"
                            stopColor="#61D7A4"
                            stopOpacity=".22"
                          />
                          <stop
                            offset="1"
                            stopColor="#61D7A4"
                            stopOpacity="0"
                          />
                        </linearGradient>
                      </defs>
                    </svg>
                  </div>
                </div>
                <div className="preview-stat">
                  <span>Income</span>
                  <strong>₹42,500</strong>
                  <small>
                    <i className="income-pill">↗ 12.4%</i> this month
                  </small>
                  <span className="preview-income-icon">
                    <ArrowUpRight size={17} />
                  </span>
                </div>
                <div className="preview-stat">
                  <span>Expenses</span>
                  <strong>₹18,200</strong>
                  <small>
                    <i className="expense-pill">↘ 4.8%</i> this month
                  </small>
                  <span className="preview-expense-icon">₹</span>
                </div>
              </div>
              <div className="preview-lower">
                <div className="preview-chart">
                  <div className="preview-section-title">
                    <strong>Cash flow</strong>
                    <span>Last 6 months⌄</span>
                  </div>
                  <div className="fake-bars">
                    <i style={{ height: "48%" }} />
                    <b style={{ height: "32%" }} />
                    <i style={{ height: "63%" }} />
                    <b style={{ height: "41%" }} />
                    <i style={{ height: "72%" }} />
                    <b style={{ height: "52%" }} />
                    <i style={{ height: "55%" }} />
                    <b style={{ height: "38%" }} />
                    <i style={{ height: "91%" }} />
                    <b style={{ height: "62%" }} />
                    <i style={{ height: "76%" }} />
                    <b style={{ height: "46%" }} />
                  </div>
                  <div className="bar-legend">
                    <span>
                      <i /> Income
                    </span>
                    <span>
                      <i /> Expenses
                    </span>
                  </div>
                </div>
                <div className="preview-activity">
                  <div className="preview-section-title">
                    <strong>Recent activity</strong>
                    <span>
                      See all <ChevronRight size={12} />
                    </span>
                  </div>
                  <div className="activity-row">
                    <span className="activity-dot groceries">G</span>
                    <span>
                      <strong>Grocery store</strong>
                      <small>Food · Today</small>
                    </span>
                    <b>−₹642.00</b>
                  </div>
                  <div className="activity-row">
                    <span className="activity-dot salary">↙</span>
                    <span>
                      <strong>Monthly salary</strong>
                      <small>Income · Yesterday</small>
                    </span>
                    <b className="amount-green">+₹38,000</b>
                  </div>
                </div>
              </div>
            </div>
            <div className="floating-note">
              <span>
                <Wallet size={16} />
              </span>
              <div>
                <strong>Looking good!</strong>
                <small>You’re under budget this month.</small>
              </div>
              <Check size={16} className="floating-check" />
            </div>
          </div>
          <div className="hero-decoration decor-one" />
          <div className="hero-decoration decor-two" />
        </section>
        <section className="trust-strip">
          <span>LESS GUESSING, MORE GOOD DECISIONS</span>
          <div>
            <ShieldCheck size={15} /> Private by design
          </div>
          <div>
            <IndianRupee size={15} /> Always free
          </div>
          <div>
            <BarChart3 size={15} /> Made for real life
          </div>
        </section>
        <section className="features-section" id="features">
          <div className="section-heading">
            <span className="eyebrow">MONEY, MEET CLARITY</span>
            <h2>
              A little more <em>in control.</em>
              <br />A lot less in the dark.
            </h2>
            <p>
              No spreadsheets, no judgment. Just a clear picture of where you
              are and a few smart tools to help you get where you’re going.
            </p>
          </div>
          <div className="benefit-grid">
            {benefits.map(({ icon: Icon, title, copy }, index) => (
              <article className="benefit-card" key={title}>
                <span className={`benefit-icon benefit-${index}`}>
                  <Icon size={20} />
                </span>
                <h3>{title}</h3>
                <p>{copy}</p>
                <Link to="/register">
                  Explore the tools <ArrowRight size={14} />
                </Link>
              </article>
            ))}
          </div>
        </section>
        <section className="closing-banner" id="how-it-works">
          <div className="closing-icon">
            <Sparkles size={22} />
          </div>
          <div>
            <span className="eyebrow">YOUR NEXT CHAPTER STARTS HERE</span>
            <h2>Make room for what matters.</h2>
            <p>
              Start seeing your spending more clearly today. It’s your money
              story — let’s make it a good one.
            </p>
          </div>
          <Link className="button button-light" to="/register">
            Get started for free <ArrowRight size={17} />
          </Link>
        </section>
      </main>
      <footer className="landing-footer">
        <Link className="brand" to="/">
          <span className="brand-mark">
            <BarChart3 size={19} />
          </span>
          <span>
            spend<span className="brand-light">wise</span>
          </span>
        </Link>
        <span>Made for a little more financial peace of mind.</span>
        <span>© {new Date().getFullYear()} SpendWise</span>
      </footer>
    </div>
  );
}
