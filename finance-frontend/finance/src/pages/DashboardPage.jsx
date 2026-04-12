import { useEffect, useState } from 'react';
import {
  TrendingUp, TrendingDown, Wallet, Users,
  ArrowUpRight, ArrowDownRight, AlertTriangle, BarChart2
} from 'lucide-react';
import {
  AreaChart, Area, BarChart, Bar, PieChart, Pie, Cell,
  XAxis, YAxis, Tooltip, ResponsiveContainer, Legend
} from 'recharts';
import { dashboardService } from '../services/api';
import {
  PageHeader, Card, StatCard, LoadingState, ErrorState, Badge
} from '../components/ui';
import { formatCurrency, formatDate, getStatusLabel } from '../utils/helpers';

const PIE_COLORS = ['#6c8eff', '#34d399', '#fbbf24', '#f87171', '#a78bfa', '#fb923c'];

const CustomTooltip = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null;
  return (
    <div style={{
      background: 'var(--surface-2)', border: '1px solid var(--border)',
      borderRadius: 8, padding: '10px 14px', fontSize: '0.8rem'
    }}>
      <p style={{ color: 'var(--text-2)', marginBottom: 6 }}>{label}</p>
      {payload.map((p, i) => (
        <p key={i} style={{ color: p.color, fontWeight: 600 }}>
          {p.name}: {formatCurrency(p.value)}
        </p>
      ))}
    </div>
  );
};

export default function DashboardPage() {
  const [summary, setSummary]     = useState(null);
  const [cashFlow, setCashFlow]   = useState([]);
  const [expenses, setExpenses]   = useState([]);
  const [recent, setRecent]       = useState([]);
  const [loading, setLoading]     = useState(true);
  const [error, setError]         = useState('');

  useEffect(() => {
    const load = async () => {
      try {
        const [s, c, e, r] = await Promise.all([
          dashboardService.getSummary(),
          dashboardService.getCashFlow(),
          dashboardService.getExpensesByCategory(),
          dashboardService.getRecentTransactions(),
        ]);
        setSummary(s.data.data);
        setCashFlow(c.data.data);
        // Transform expenses object to pie data
        const expObj = e.data.data || {};
        setExpenses(
          Object.entries(expObj).map(([name, value]) => ({ name, value }))
        );
        setRecent(r.data.data || []);
      } catch {
        setError('Impossible de charger le tableau de bord');
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  if (loading) return <LoadingState />;
  if (error)   return <ErrorState message={error} />;

  return (
    <div>
      <div className="dashboard-hero">
        <div className="dashboard-hero__panel">
          <PageHeader
            title="Tableau de bord"
            subtitle={`Aperçu financier — ${new Date().toLocaleDateString('fr-FR', { month: 'long', year: 'numeric' })}`}
          />
          <p className="dashboard-hero__subtext">
            Visualisez l’évolution de vos recettes et dépenses dans un espace plus vivant, avec des données à portée de main et un style résolument moderne.
          </p>
        </div>

        <div className="dashboard-hero__grid">
          <StatCard
            label="Trésorerie actuelle"
            value={formatCurrency(summary?.cash_balance)}
            icon={<Wallet size={18} />}
            color={summary?.cash_balance >= 0 ? 'default' : 'danger'}
          />
          <StatCard
            label="Revenus du mois"
            value={formatCurrency(summary?.monthly_income)}
            icon={<TrendingUp size={18} />}
            color="success"
          />
          <StatCard
            label="Dépenses du mois"
            value={formatCurrency(summary?.monthly_expenses)}
            icon={<TrendingDown size={18} />}
            color="danger"
          />
          <StatCard
            label="Bénéfice net"
            value={formatCurrency(summary?.monthly_profit)}
            icon={<BarChart2 size={18} />}
            color={summary?.monthly_profit >= 0 ? 'success' : 'danger'}
          />
        </div>
      </div>

      <div className="dashboard-metric-grid">
        <StatCard
          label="À recevoir"
          value={formatCurrency(summary?.receivables)}
          icon={<ArrowUpRight size={18} />}
          color="default"
        />
        <StatCard
          label="À payer"
          value={formatCurrency(summary?.payables)}
          icon={<ArrowDownRight size={18} />}
          color="warning"
        />
      </div>

      {summary?.unread_alerts > 0 && (
        <div className="dashboard-alerts">
          <AlertTriangle size={16} />
          Vous avez <strong>{summary.unread_alerts} alerte(s)</strong> non lue(s)
        </div>
      )}

      {/* Charts row */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16, marginBottom: 24 }}
           className="charts-row">
        {/* Cash flow chart */}
        <Card className="dashboard-panel">
          <p className="section-title">Flux de trésorerie (6 mois)</p>
          <div className="chart-wrap" style={{ height: 240 }}>
            <ResponsiveContainer>
              <AreaChart data={cashFlow}>
                <defs>
                  <linearGradient id="incGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#34d399" stopOpacity={0.25} />
                    <stop offset="100%" stopColor="#34d399" stopOpacity={0} />
                  </linearGradient>
                  <linearGradient id="expGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#f87171" stopOpacity={0.25} />
                    <stop offset="100%" stopColor="#f87171" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <XAxis dataKey="month" tick={{ fontSize: 11, fill: 'var(--text-3)' }} tickLine={false} axisLine={false} />
                <YAxis tick={{ fontSize: 11, fill: 'var(--text-3)' }} tickLine={false} axisLine={false} tickFormatter={v => `${(v/1000).toFixed(0)}k`} />
                <Tooltip content={<CustomTooltip />} />
                <Area type="monotone" dataKey="income" name="Revenus" stroke="#34d399" fill="url(#incGrad)" strokeWidth={2} />
                <Area type="monotone" dataKey="expenses" name="Dépenses" stroke="#f87171" fill="url(#expGrad)" strokeWidth={2} />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </Card>

        {/* Expenses by category */}
        <Card className="dashboard-panel">
          <p className="section-title">Dépenses par catégorie</p>
          {expenses.length > 0 ? (
            <div className="chart-wrap" style={{ height: 240 }}>
              <ResponsiveContainer>
                <PieChart>
                  <Pie data={expenses} cx="50%" cy="50%" innerRadius={60} outerRadius={90}
                    paddingAngle={3} dataKey="value">
                    {expenses.map((_, i) => (
                      <Cell key={i} fill={PIE_COLORS[i % PIE_COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip formatter={v => formatCurrency(v)} />
                  <Legend iconType="circle" iconSize={8} formatter={v => (
                    <span style={{ fontSize: '0.78rem', color: 'var(--text-2)' }}>{v}</span>
                  )} />
                </PieChart>
              </ResponsiveContainer>
            </div>
          ) : (
            <div className="state-center" style={{ padding: 40 }}>
              <p className="state-text">Aucune dépense ce mois</p>
            </div>
          )}
        </Card>
      </div>

      {/* Transactions récentes */}
      <Card>
        <p className="section-title">Transactions récentes</p>
        {recent.length === 0 ? (
          <div className="state-center" style={{ padding: 40 }}>
            <p className="state-text">Aucune transaction récente</p>
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column' }}>
            {recent.map(tx => (
              <div key={tx.id} style={{
                display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                padding: '12px 0', borderBottom: '1px solid var(--border)'
              }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                  <div style={{
                    width: 36, height: 36, borderRadius: 8,
                    background: tx.type === 'income' ? 'var(--success-soft)' : 'var(--danger-soft)',
                    color: tx.type === 'income' ? 'var(--success)' : 'var(--danger)',
                    display: 'flex', alignItems: 'center', justifyContent: 'center'
                  }}>
                    {tx.type === 'income' ? <ArrowUpRight size={16} /> : <ArrowDownRight size={16} />}
                  </div>
                  <div>
                    <p style={{ fontSize: '0.875rem', fontWeight: 500 }}>{tx.description}</p>
                    <p style={{ fontSize: '0.75rem', color: 'var(--text-3)', marginTop: 2 }}>
                      {tx.category?.name || '—'} · {formatDate(tx.date)}
                    </p>
                  </div>
                </div>
                <div style={{ textAlign: 'right' }}>
                  <p className={`amount--${tx.type}`}>
                    {tx.type === 'income' ? '+' : '-'}{formatCurrency(tx.amount)}
                  </p>
                  <Badge variant={tx.type}>{getStatusLabel(tx.type)}</Badge>
                </div>
              </div>
            ))}
          </div>
        )}
      </Card>

      <style>{`
        @media (max-width: 768px) {
          .charts-row { grid-template-columns: 1fr !important; }
        }
      `}</style>
    </div>
  );
}
