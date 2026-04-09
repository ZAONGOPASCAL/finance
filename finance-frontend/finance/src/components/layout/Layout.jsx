import { useState } from 'react';
import { Outlet, NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth';
import {
  LayoutDashboard, ArrowLeftRight, CreditCard, FileText,
  Tag, BarChart2, Bell, LogOut, Menu, X, TrendingUp, ChevronDown
} from 'lucide-react';
import './Layout.css';

const NAV_ITEMS = [
  { to: '/dashboard',    icon: LayoutDashboard, label: 'Tableau de bord' },
  { to: '/transactions', icon: ArrowLeftRight,   label: 'Transactions' },
  { to: '/debts',        icon: CreditCard,        label: 'Dettes' },
  { to: '/invoices',     icon: FileText,          label: 'Factures' },
  { to: '/categories',   icon: Tag,               label: 'Catégories' },
  { to: '/reports',      icon: BarChart2,          label: 'Rapports' },
  { to: '/alerts',       icon: Bell,              label: 'Alertes' },
];

export default function Layout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [userMenuOpen, setUserMenuOpen] = useState(false);

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  return (
    <div className="layout">
      {/* Mobile overlay */}
      {sidebarOpen && (
        <div className="sidebar-overlay" onClick={() => setSidebarOpen(false)} />
      )}

      {/* Sidebar */}
      <aside className={`sidebar ${sidebarOpen ? 'sidebar--open' : ''}`}>
        <div className="sidebar__header">
          <div className="sidebar__logo">
            <TrendingUp size={22} />
            <span>Finance</span>
          </div>
          <button
            className="sidebar__close"
            onClick={() => setSidebarOpen(false)}
          >
            <X size={18} />
          </button>
        </div>

        <nav className="sidebar__nav">
          {NAV_ITEMS.map(({ to, icon: Icon, label }) => (
            <NavLink
              key={to}
              to={to}
              className={({ isActive }) =>
                `nav-item ${isActive ? 'nav-item--active' : ''}`
              }
              onClick={() => setSidebarOpen(false)}
            >
              <Icon size={18} />
              <span>{label}</span>
            </NavLink>
          ))}
        </nav>

        <div className="sidebar__footer">
          <button className="sidebar__logout" onClick={handleLogout}>
            <LogOut size={16} />
            <span>Déconnexion</span>
          </button>
        </div>
      </aside>

      {/* Main content */}
      <div className="main">
        <header className="topbar">
          <button
            className="topbar__menu-btn"
            onClick={() => setSidebarOpen(true)}
          >
            <Menu size={20} />
          </button>

          <div className="topbar__title" />

          <div className="topbar__right">
            <div
              className="topbar__user"
              onClick={() => setUserMenuOpen(!userMenuOpen)}
            >
              <div className="user-avatar">
                {user?.name?.[0]?.toUpperCase() || 'U'}
              </div>
              <span className="user-name">{user?.name || 'Utilisateur'}</span>
              <ChevronDown size={14} />

              {userMenuOpen && (
                <div className="user-dropdown">
                  <div className="user-dropdown__info">
                    <strong>{user?.name}</strong>
                    <span>{user?.email}</span>
                  </div>
                  <button onClick={handleLogout} className="user-dropdown__logout">
                    <LogOut size={14} />
                    Déconnexion
                  </button>
                </div>
              )}
            </div>
          </div>
        </header>

        <main className="content">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
