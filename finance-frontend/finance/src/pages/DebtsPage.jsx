import { useState, useEffect, useCallback } from 'react';
import { Plus, Pencil, Trash2, CreditCard, DollarSign } from 'lucide-react';
import { debtService } from '../services/api';
import {
  PageHeader, Button, Card, Table, Td, Badge, Modal, Input, Select, Textarea,
  SearchInput, LoadingState, EmptyState, ErrorState, ConfirmDialog, Toast, StatCard
} from '../components/ui';
import { formatCurrency, formatDate, formatDateInput, getStatusLabel } from '../utils/helpers';

const EMPTY_FORM = {
  title: '', amount: '', remaining_amount: '', due_date: '',
  type: 'payable', status: 'pending', description: '',
};

export default function DebtsPage() {
  const [debts, setDebts]         = useState([]);
  const [loading, setLoading]     = useState(true);
  const [error, setError]         = useState('');
  const [search, setSearch]       = useState('');
  const [filterStatus, setFilter] = useState('');
  const [modal, setModal]         = useState(false);
  const [editItem, setEditItem]   = useState(null);
  const [form, setForm]           = useState(EMPTY_FORM);
  const [saving, setSaving]       = useState(false);
  const [deleteId, setDeleteId]   = useState(null);
  const [deleting, setDeleting]   = useState(false);
  const [payModal, setPayModal]   = useState(null);
  const [payAmount, setPayAmount] = useState('');
  const [toast, setToast]         = useState(null);

  const showToast = (msg, type = 'success') => {
    setToast({ message: msg, type });
    setTimeout(() => setToast(null), 3500);
  };

  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      const params = {};
      if (filterStatus) params.status = filterStatus;
      const res = await debtService.getAll(params);
      setDebts(res.data?.data?.data || res.data?.data || []);
    } catch {
      setError('Erreur de chargement des dettes');
    } finally {
      setLoading(false);
    }
  }, [filterStatus]);

  useEffect(() => { loadData(); }, [loadData]);

  const openCreate = () => {
    setEditItem(null);
    setForm(EMPTY_FORM);
    setModal(true);
  };

  const openEdit = (d) => {
    setEditItem(d);
    setForm({
      title: d.title, amount: d.amount, remaining_amount: d.remaining_amount,
      due_date: formatDateInput(d.due_date), type: d.type || 'payable',
      status: d.status, description: d.description || '',
    });
    setModal(true);
  };

  const handleSave = async e => {
    e.preventDefault();
    setSaving(true);
    try {
      if (editItem) {
        await debtService.update(editItem.id, form);
        showToast('Dette mise à jour');
      } else {
        await debtService.create(form);
        showToast('Dette créée');
      }
      setModal(false);
      loadData();
    } catch (err) {
      showToast(err.response?.data?.message || 'Erreur', 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    setDeleting(true);
    try {
      await debtService.delete(deleteId);
      showToast('Dette supprimée');
      setDeleteId(null);
      loadData();
    } catch {
      showToast('Erreur suppression', 'error');
    } finally {
      setDeleting(false);
    }
  };

  const handlePayment = async () => {
    if (!payAmount) return;
    setSaving(true);
    try {
      await debtService.addPayment(payModal, { amount: parseFloat(payAmount) });
      showToast('Paiement enregistré');
      setPayModal(null);
      setPayAmount('');
      loadData();
    } catch (err) {
      showToast(err.response?.data?.message || 'Erreur paiement', 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleReminder = async (id) => {
    try {
      await debtService.sendReminder(id);
      showToast('Rappel envoyé');
    } catch {
      showToast('Erreur envoi rappel', 'error');
    }
  };

  const filtered = debts.filter(d =>
    d.title?.toLowerCase().includes(search.toLowerCase())
  );

  const totalRemaining = debts.reduce((s, d) => s + (parseFloat(d.remaining_amount) || 0), 0);
  const overdueCount   = debts.filter(d => d.status === 'overdue').length;
  const paidCount      = debts.filter(d => d.status === 'paid').length;

  if (loading) return <LoadingState />;
  if (error)   return <ErrorState message={error} />;

  return (
    <div>
      <PageHeader
        title="Dettes"
        subtitle="Gérez vos créances et dettes fournisseurs"
        actions={
          <Button icon={<Plus size={15} />} onClick={openCreate}>
            Nouvelle dette
          </Button>
        }
      />

      <div className="stats-grid" style={{ gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))' }}>
        <StatCard label="Montant restant total" value={formatCurrency(totalRemaining)}
          icon={<CreditCard size={18} />} color="warning" />
        <StatCard label="En retard" value={overdueCount}
          icon={<CreditCard size={18} />} color="danger" />
        <StatCard label="Réglées" value={paidCount}
          icon={<DollarSign size={18} />} color="success" />
      </div>

      <div className="filters-bar">
        <SearchInput placeholder="Rechercher..." value={search}
          onChange={e => setSearch(e.target.value)} style={{ width: 220 }} />
        <select className="form-select" style={{ width: 160 }}
          value={filterStatus} onChange={e => setFilter(e.target.value)}>
          <option value="">Tous les statuts</option>
          <option value="pending">En attente</option>
          <option value="overdue">En retard</option>
          <option value="paid">Payé</option>
        </select>
      </div>

      <Card style={{ padding: 0 }}>
        <Table headers={['Titre', 'Type', 'Montant', 'Restant', 'Échéance', 'Statut', 'Actions']}>
          {filtered.length === 0
            ? <tr><td colSpan={7}><EmptyState message="Aucune dette trouvée" /></td></tr>
            : filtered.map(d => (
              <tr key={d.id}>
                <Td>
                  <p style={{ fontWeight: 500 }}>{d.title}</p>
                  {d.description && (
                    <p style={{ fontSize: '0.75rem', color: 'var(--text-3)', marginTop: 2 }}>
                      {d.description.substring(0, 50)}...
                    </p>
                  )}
                </Td>
                <Td><Badge variant={d.type || 'default'}>{getStatusLabel(d.type || 'payable')}</Badge></Td>
                <Td className="amount--neutral">{formatCurrency(d.amount)}</Td>
                <Td>
                  <span style={{
                    color: d.remaining_amount > 0 ? 'var(--warning)' : 'var(--success)',
                    fontWeight: 600
                  }}>
                    {formatCurrency(d.remaining_amount)}
                  </span>
                </Td>
                <Td style={{ color: 'var(--text-2)', fontSize: '0.8rem' }}>
                  {formatDate(d.due_date)}
                </Td>
                <Td><Badge variant={d.status}>{getStatusLabel(d.status)}</Badge></Td>
                <Td>
                  <div className="action-row">
                    {d.status !== 'paid' && (
                      <Button variant="ghost" size="sm" icon={<DollarSign size={13} />}
                        onClick={() => { setPayModal(d.id); setPayAmount(''); }}
                        title="Paiement" />
                    )}
                    <Button variant="ghost" size="sm" icon={<Pencil size={13} />}
                      onClick={() => openEdit(d)} />
                    <Button variant="ghost" size="sm" icon={<Trash2 size={13} />}
                      onClick={() => setDeleteId(d.id)}
                      style={{ color: 'var(--danger)' }} />
                  </div>
                </Td>
              </tr>
            ))
          }
        </Table>
      </Card>

      {/* Form modal */}
      <Modal open={modal} onClose={() => setModal(false)}
        title={editItem ? 'Modifier la dette' : 'Nouvelle dette'}>
        <form onSubmit={handleSave}>
          <div className="form-grid form-grid--2">
            <Input label="Titre" value={form.title}
              onChange={e => setForm(p => ({ ...p, title: e.target.value }))}
              placeholder="Ex: Fournisseur FasoCommerce" required style={{ gridColumn: '1/-1' }} />
            <Input label="Montant total" type="number" step="0.01" min="0"
              value={form.amount} onChange={e => setForm(p => ({ ...p, amount: e.target.value }))} required />
            <Input label="Montant restant" type="number" step="0.01" min="0"
              value={form.remaining_amount}
              onChange={e => setForm(p => ({ ...p, remaining_amount: e.target.value }))} required />
            <Select label="Type" value={form.type}
              onChange={e => setForm(p => ({ ...p, type: e.target.value }))}>
              <option value="payable">À payer (fournisseur)</option>
              <option value="receivable">À recevoir (client)</option>
            </Select>
            <Select label="Statut" value={form.status}
              onChange={e => setForm(p => ({ ...p, status: e.target.value }))}>
              <option value="pending">En attente</option>
              <option value="paid">Payé</option>
              <option value="overdue">En retard</option>
            </Select>
            <Input label="Date d'échéance" type="date" value={form.due_date}
              onChange={e => setForm(p => ({ ...p, due_date: e.target.value }))} required
              style={{ gridColumn: '1/-1' }} />
            <Textarea label="Description" value={form.description}
              onChange={e => setForm(p => ({ ...p, description: e.target.value }))}
              placeholder="Notes..." style={{ gridColumn: '1/-1' }} />
          </div>
          <div style={{ display: 'flex', gap: 10, justifyContent: 'flex-end', marginTop: 20 }}>
            <Button type="button" variant="ghost" onClick={() => setModal(false)}>Annuler</Button>
            <Button type="submit" loading={saving}>{editItem ? 'Mettre à jour' : 'Créer'}</Button>
          </div>
        </form>
      </Modal>

      {/* Payment modal */}
      <Modal open={!!payModal} onClose={() => setPayModal(null)} title="Enregistrer un paiement" size="sm">
        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          <Input label="Montant du paiement" type="number" step="0.01" min="0.01"
            value={payAmount} onChange={e => setPayAmount(e.target.value)} placeholder="0" />
          <div style={{ display: 'flex', gap: 10, justifyContent: 'flex-end' }}>
            <Button variant="ghost" onClick={() => setPayModal(null)}>Annuler</Button>
            <Button onClick={handlePayment} loading={saving} disabled={!payAmount}>
              Confirmer
            </Button>
          </div>
        </div>
      </Modal>

      <ConfirmDialog open={!!deleteId} onClose={() => setDeleteId(null)}
        onConfirm={handleDelete} loading={deleting}
        message="Supprimer cette dette définitivement ?" />

      {toast && <Toast message={toast.message} type={toast.type} onClose={() => setToast(null)} />}
    </div>
  );
}
