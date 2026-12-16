import { useState } from 'react';
import { NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import {
  ArrowDownLeft, ArrowLeftRight, ArrowUpRight, BarChart3, CircleHelp,
  LayoutDashboard, LogOut, Menu, Settings, Target, Wallet, X,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext.jsx';

const navigation = [
  { to: '/app', label: 'Overview', icon: LayoutDashboard, end: true },
  { to: '/app/transactions', label: 'Transactions', icon: ArrowLeftRight },
  { to: '/app/budgets', label: 'Budgets', icon: Wallet },
  { to: '/app/goals', label: 'Savings Goals', icon: Target },
  { to: '/app/profile', label: 'Settings', icon: Settings },
];

function Sidebar({ closeMenu }) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  return (
    <aside className="sidebar">
      <NavLink className="brand sidebar-brand" to="/app" onClick={closeMenu}>
        <span className="brand-mark"><BarChart3 size={21} strokeWidth={2.5} /></span>
        <span>spend<span className="brand-light">wise</span></span>
      </NavLink>
      <div className="nav-caption">WORKSPACE</div>
      <nav className="side-nav">
        {navigation.map(({ to, label, icon: Icon, end }) => (
          <NavLink key={to} to={to} end={end} onClick={closeMenu} className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>
            <Icon size={19} strokeWidth={1.9} /><span>{label}</span>
          </NavLink>
        ))}
      </nav>
      <div className="sidebar-bottom">
        <div className="sidebar-help"><CircleHelp size={18} /><div><strong>Need a hand?</strong><span>Your money journey, made simple.</span></div></div>
        <button className="profile-chip" onClick={() => { logout(); navigate('/'); }}>
          <span className="avatar">{user?.name?.slice(0, 1).toUpperCase() || 'U'}</span>
          <span className="profile-copy"><strong>{user?.name || 'Your account'}</strong><small>{user?.email}</small></span>
          <LogOut size={17} className="logout-icon" />
        </button>
      </div>
    </aside>
  );
}

export default function AppLayout() {
  const [menuOpen, setMenuOpen] = useState(false);
  const location = useLocation();
  const title = navigation.find(({ to, end }) => end ? location.pathname === to : location.pathname.startsWith(to))?.label || 'Your finances';

  return (
    <div className="app-shell">
      {menuOpen && <button className="mobile-backdrop" aria-label="Close navigation" onClick={() => setMenuOpen(false)} />}
      <div className={`sidebar-wrap ${menuOpen ? 'sidebar-open' : ''}`}>
        <Sidebar closeMenu={() => setMenuOpen(false)} />
        <button className="mobile-sidebar-close" aria-label="Close navigation" onClick={() => setMenuOpen(false)}><X size={20} /></button>
      </div>
      <div className="workspace">
        <header className="topbar">
          <button className="mobile-menu-button" aria-label="Open navigation" onClick={() => setMenuOpen(true)}><Menu size={21} /></button>
          <div className="topbar-title">{title}<span>Welcome back, {useAuth().user?.name?.split(' ')[0] || 'there'}.</span></div>
          <div className="topbar-date"><span className="live-dot" /> Your finances, all in one place</div>
          <NavLink to="/app/profile" className="topbar-avatar" aria-label="Open settings">{useAuth().user?.name?.slice(0, 1).toUpperCase() || 'U'}</NavLink>
        </header>
        <main className="main-content"><Outlet /></main>
      </div>
    </div>
  );
}
