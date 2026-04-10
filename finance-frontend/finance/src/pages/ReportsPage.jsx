import { useState } from 'react';
import { Download, BarChart2 } from 'lucide-react';
import {
  BarChart, Bar, LineChart, Line, XAxis, YAxis, Tooltip,
  ResponsiveContainer, CartesianGrid, Legend
} from 'recharts';
import { reportService } from '../services/api';
import {
  PageHeader, Button, Card, Select, Input, LoadingState, ErrorState, Toast, StatCard
} from '../components/ui';
import { formatCurrency, downloadBlob } from '../utils/helpers';

const REPORT_TYPES = [
  { value: 'monthly', label: 'Mensuel' },
  { value: 'yearly',  label: 'Annuel' },
  { value: 'daily',   label: 'Journalier' },
  { value: 'custom',  label: 'Personnalisé' },
];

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

export default function ReportsPage() {
  const [reportType, setReportType] = useState('monthly');
  const [startDate, setStartDate]   = useState('');
  const [endDate, setEndDate]       = useState('');
  const [data, setData]             = useState(null);
  const [loading, setLoading]       = useState(false);
  const [error, setError]           = useState('');
  const [toast, setToast]           = useState(null);
  const [exporting, setExporting]   = useState('');

  const showToast = (msg, type = 'success') => {
    setToast({ message: msg, type });
    setTimeout(() => setToast(null), 3500);
  };

  const loadReport = async () => {
    setLoading(true);
    setError('');
    try {
      const params = {};
      if (reportType === 'custom') {
        params.start_date = startDate;
        params.end_date   = endDate;
      }
      let res;
      if (reportType === 'daily')        res = await reportService.getDaily(params);
      else if (reportType === 'yearly')  res = await reportService.getYearly(params);
      else if (reportType === 'custom')  res = await reportService.getCustom(params);
      else                               res = await reportService.getMonthly(params);
      setData(res.data);
    } catch {
      setError('Erreur lors de la génération du rapport');
    } finally {
      setLoading(false);
    }
  };

  const handleExport = async (format) => {
    setExporting(format);
    try {
      const params = reportType === 'custom' ? { start_date: startDate, end_date: endDate } : {};
      const blob = format === 'pdf'
        ? (await reportService.exportPdf(params)).data
        : (await reportService.exportExcel(params)).data;
      downloadBlob(blob, `rapport-finance.${format === 'pdf' ? 'pdf' : 'xlsx'}`);
      showToast(`Export ${format.toUpperCase()} téléchargé`);
    } catch {
      showToast('Erreur export', 'error');
    } finally {
      setExporting('');
    }
  };

  // Construire les données du graphique à partir de la réponse (structure flexible)
  const chartData = Array.isArray(data) ? data : (data?.data || data?.transactions || []);

  const totalIncome   = chartData.reduce((s, d) => s + (parseFloat(d.income  || d.total_income  || 0)), 0);
  const totalExpenses = chartData.reduce((s, d) => s + (parseFloat(d.expenses || d.total_expenses || 0)), 0);
  const totalBalance  = totalIncome - totalExpenses;

  return (
    <div>
      <PageHeader
        title="Rapports"
        subtitle="Analysez vos performances financières"
        actions={
          <div className="action-row">
            <Button variant="secondary" size="sm" icon={<Download size={13} />}
              loading={exporting === 'pdf'} onClick={() => handleExport('pdf')}>
              PDF
            </Button>
            <Button variant="secondary" size="sm" icon={<Download size={13} />}
              loading={exporting === 'excel'} onClick={() => handleExport('excel')}>
              Excel
            </Button>
          </div>
        }
      />

      {/* Controls */}
      <Card style={{ marginBottom: 24 }}>
        <div style={{ display: 'flex', gap: 14, flexWrap: 'wrap', alignItems: 'flex-end' }}>
          <Select label="Type de rapport" value={reportType}
            onChange={e => setReportType(e.target.value)} style={{ minWidth: 160 }}>
            {REPORT_TYPES.map(r => (
              <option key={r.value} value={r.value}>{r.label}</option>
            ))}
          </Select>

          {reportType === 'custom' && (
            <>
              <Input label="Date début" type="date" value={startDate}
                onChange={e => setStartDate(e.target.value)} />
              <Input label="Date fin" type="date" value={endDate}
                onChange={e => setEndDate(e.target.value)} />
            </>
          )}

          <Button onClick={loadReport} loading={loading} icon={<BarChart2 size={15} />}>
            Générer le rapport
          </Button>
        </div>
      </Card>

      {loading && <LoadingState />}
      {error && !loading && <ErrorState message={error} />}

      {data && !loading && (
        <>
          {/* KPIs */}
          <div className="stats-grid" style={{ marginBottom: 24 }}>
            <StatCard label="Total revenus" value={formatCurrency(totalIncome)}
              color="success" icon={<BarChart2 size={18} />} />
            <StatCard label="Total dépenses" value={formatCurrency(totalExpenses)}
              color="danger" icon={<BarChart2 size={18} />} />
            <StatCard label="Solde net" value={formatCurrency(totalBalance)}
              color={totalBalance >= 0 ? 'success' : 'danger'} icon={<BarChart2 size={18} />} />
          </div>

          {chartData.length > 0 && (
            <>
              {/* Bar chart */}
              <Card style={{ marginBottom: 16 }}>
                <p className="section-title">Revenus vs Dépenses</p>
                <div style={{ height: 300 }}>
                  <ResponsiveContainer>
                    <BarChart data={chartData} barGap={4}>
                      <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" vertical={false} />
                      <XAxis dataKey="period" tick={{ fontSize: 11, fill: 'var(--text-3)' }}
                        tickLine={false} axisLine={false} />
                      <YAxis tick={{ fontSize: 11, fill: 'var(--text-3)' }}
                        tickLine={false} axisLine={false}
                        tickFormatter={v => `${(v / 1000).toFixed(0)}k`} />
                      <Tooltip content={<CustomTooltip />} />
                      <Legend iconType="circle" iconSize={8} />
                      <Bar dataKey="income"   name="Revenus"  fill="#34d399" radius={[4,4,0,0]} />
                      <Bar dataKey="expenses" name="Dépenses" fill="#f87171" radius={[4,4,0,0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </Card>

              {/* Line chart for balance */}
              <Card>
                <p className="section-title">Évolution du solde</p>
                <div style={{ height: 240 }}>
                  <ResponsiveContainer>
                    <LineChart data={chartData}>
                      <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" vertical={false} />
                      <XAxis dataKey="period" tick={{ fontSize: 11, fill: 'var(--text-3)' }}
                        tickLine={false} axisLine={false} />
                      <YAxis tick={{ fontSize: 11, fill: 'var(--text-3)' }}
                        tickLine={false} axisLine={false}
                        tickFormatter={v => `${(v / 1000).toFixed(0)}k`} />
                      <Tooltip content={<CustomTooltip />} />
                      <Line type="monotone" dataKey="balance" name="Solde"
                        stroke="#6c8eff" strokeWidth={2.5} dot={false} />
                    </LineChart>
                  </ResponsiveContainer>
                </div>
              </Card>
            </>
          )}
        </>
      )}

      {!data && !loading && (
        <Card>
          <div className="state-center" style={{ padding: 60 }}>
            <BarChart2 size={48} style={{ color: 'var(--text-3)', opacity: 0.4 }} />
            <p className="state-text">Sélectionnez un type de rapport et cliquez sur "Générer"</p>
          </div>
        </Card>
      )}

      {toast && <Toast message={toast.message} type={toast.type} onClose={() => setToast(null)} />}
    </div>
  );
}
