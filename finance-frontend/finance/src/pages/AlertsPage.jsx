import { useState, useEffect, useCallback } from 'react';
import { Bell, Check, CheckCheck, Trash2, AlertTriangle, Info, AlertCircle } from 'lucide-react';
import { alertService } from '../services/api';
import {
  PageHeader, Button, Card, LoadingState, EmptyState, ErrorState,
  ConfirmDialog, Toast, Badge
} from '../components/ui';
import { formatDate } from '../utils/helpers';

const ALERT_ICONS = {
  warning: AlertTriangle,
  info: Info,
  error: AlertCircle,
  default: Bell,
};

const ALERT_COLORS = {
  warning: 'var(--warning)',
  info: 'var(--accent)',
  error: 'var(--danger)',
  default: 'var(--text-2)',
};

const ALERT_BG = {
  warning: 'var(--warning-soft)',
  info: 'var(--accent-soft)',
  error: 'var(--danger-soft)',
  default: 'var(--surface-3)',
};

export default function AlertsPage() {
  const [alerts, setAlerts]     = useState([]);
  const [loading, setLoading]   = useState(true);
  const [error, setError]       = useState('');
  const [deleteId, setDeleteId] = useState(null);
  const [deleting, setDeleting] = useState(false);
  const [toast, setToast]       = useState(null);
  const [markingAll, setMarkingAll] = useState(false);

  const showToast = (msg, type = 'success') => {
    setToast({ message: msg, type });
    setTimeout(() => setToast(null), 3500);
  };

  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      const res = await alertService.getAll();
      setAlerts(res.data?.data || []);
    } catch {
      setError('Erreur de chargement des alertes');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { loadData(); }, [loadData]);

  const handleMarkRead = async (id) => {
    try {
      await alertService.markAsRead(id);
      setAlerts(prev => prev.map(a => a.id === id ? { ...a, is_read: true } : a));
    } catch {
      showToast('Erreur', 'error');
    }
  };

  const handleMarkAllRead = async () => {
    setMarkingAll(true);
    try {
      await alertService.markAllAsRead();
      setAlerts(prev => prev.map(a => ({ ...a, is_read: true })));
      showToast('Toutes les alertes marquées comme lues');
    } catch {
      showToast('Erreur', 'error');
    } finally {
      setMarkingAll(false);
    }
  };

  const handleDelete = async () => {
    setDeleting(true);
    try {
      await alertService.delete(deleteId);
      setAlerts(prev => prev.filter(a => a.id !== deleteId));
      showToast('Alerte supprimée');
      setDeleteId(null);
    } catch {
      showToast('Erreur suppression', 'error');
    } finally {
      setDeleting(false);
    }
  };

  const unreadCount = alerts.filter(a => !a.is_read).length;

  if (loading) return <LoadingState />;
  if (error)   return <ErrorState message={error} />;

  return (
    <div>
      <PageHeader
        title="Alertes"
        subtitle={unreadCount > 0 ? `${unreadCount} alerte(s) non lue(s)` : 'Toutes les alertes sont lues'}
        actions={
          unreadCount > 0 && (
            <Button variant="secondary" icon={<CheckCheck size={15} />}
              loading={markingAll} onClick={handleMarkAllRead}>
              Tout marquer comme lu
            </Button>
          )
        }
      />

      {alerts.length === 0 ? (
        <Card>
          <EmptyState
            message="Aucune alerte pour le moment"
            icon={<Bell size={40} />}
          />
        </Card>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          {alerts.map(alert => {
            const type = alert.type || 'default';
            const Icon = ALERT_ICONS[type] || ALERT_ICONS.default;
            const color = ALERT_COLORS[type] || ALERT_COLORS.default;
            const bg = ALERT_BG[type] || ALERT_BG.default;

            return (
              <Card key={alert.id} style={{
                display: 'flex', alignItems: 'flex-start', gap: 14,
                opacity: alert.is_read ? 0.65 : 1,
                borderLeft: !alert.is_read ? `3px solid ${color}` : '3px solid transparent',
                transition: 'opacity 0.2s',
              }}>
                <div style={{
                  width: 38, height: 38, borderRadius: 9, flexShrink: 0,
                  background: bg, color, display: 'flex',
                  alignItems: 'center', justifyContent: 'center',
                }}>
                  <Icon size={17} />
                </div>

                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 4 }}>
                    <p style={{ fontWeight: 600, fontSize: '0.875rem' }}>
                      {alert.title || alert.message}
                    </p>
                    {!alert.is_read && (
                      <span style={{
                        width: 7, height: 7, borderRadius: '50%',
                        background: color, display: 'inline-block', flexShrink: 0
                      }} />
                    )}
                  </div>
                  {alert.title && alert.message && (
                    <p style={{ fontSize: '0.8rem', color: 'var(--text-2)', marginBottom: 4 }}>
                      {alert.message}
                    </p>
                  )}
                  <p style={{ fontSize: '0.72rem', color: 'var(--text-3)' }}>
                    {formatDate(alert.created_at)}
                  </p>
                </div>

                <div className="action-row" style={{ flexShrink: 0 }}>
                  {!alert.is_read && (
                    <Button variant="ghost" size="sm" icon={<Check size={13} />}
                      onClick={() => handleMarkRead(alert.id)} title="Marquer comme lu"
                      style={{ color: 'var(--success)' }} />
                  )}
                  <Button variant="ghost" size="sm" icon={<Trash2 size={13} />}
                    onClick={() => setDeleteId(alert.id)}
                    style={{ color: 'var(--danger)' }} />
                </div>
              </Card>
            );
          })}
        </div>
      )}

      <ConfirmDialog open={!!deleteId} onClose={() => setDeleteId(null)}
        onConfirm={handleDelete} loading={deleting}
        message="Supprimer cette alerte ?" />

      {toast && <Toast message={toast.message} type={toast.type} onClose={() => setToast(null)} />}
    </div>
  );
}
