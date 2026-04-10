import { useState, useEffect, useCallback } from 'react';
import { Plus, Pencil, Trash2, CheckCircle, Upload, FileText } from 'lucide-react';
import { invoiceService } from '../services/api';
import {
  PageHeader, Button, Card, Table, Td, Badge, Modal, Input, Select, Textarea,
  SearchInput, LoadingState, EmptyState, ErrorState, ConfirmDialog, Toast, StatCard
} from '../components/ui';
import { formatCurrency, formatDate, formatDateInput, getStatusLabel } from '../utils/helpers';

const EMPTY_FORM = {
  invoice_number: '', amount: '', issue_date: formatDateInput(new Date()),
  due_date: '', status: 'draft', notes: '',
};

export default function InvoicesPage() {
  const [invoices, setInvoices]   = useState([]);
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
  const [toast, setToast]         = useState(null);
  const [fileModal, setFileModal] = useState(null);
  const [file, setFile]           = useState(null);

  const showToast = (msg, type = 'success') => {
    setToast({ message: msg, type });
    setTimeout(() => setToast(null), 3500);
  };

  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      const params = {};
      if (filterStatus) params.status = filterStatus;
      const res = await invoiceService.getAll(params);
      setInvoices(res.data?.data?.data || res.data?.data || []);
    } catch {
      setError('Erreur de chargement des factures');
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

  const openEdit = (inv) => {
    setEditItem(inv);
    setForm({
      invoice_number: inv.invoice_number, amount: inv.amount,
      issue_date: formatDateInput(inv.issue_date), due_date: formatDateInput(inv.due_date),
      status: inv.status, notes: inv.notes || '',
    });
    setModal(true);
  };

  const handleSave = async e => {
    e.preventDefault();
    setSaving(true);
    try {
      if (editItem) {
        await invoiceService.update(editItem.id, form);
        showToast('Facture mise à jour');
      } else {
        await invoiceService.create(form);
        showToast('Facture créée');
      }
      setModal(false);
      loadData();
    } catch (err) {
      const serverErrors = err.response?.data?.errors;
      const message = err.response?.data?.message ||
        (serverErrors ? Object.values(serverErrors).flat().join(' ') : 'Erreur');
      showToast(message, 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleMarkPaid = async (id) => {
    try {
      await invoiceService.markAsPaid(id);
      showToast('Facture marquée comme payée');
      loadData();
    } catch {
      showToast('Erreur', 'error');
    }
  };

  const handleDelete = async () => {
    setDeleting(true);
    try {
      await invoiceService.delete(deleteId);
      showToast('Facture supprimée');
      setDeleteId(null);
      loadData();
    } catch (err) {
      showToast(err.response?.data?.message || 'Erreur suppression', 'error');
    } finally {
      setDeleting(false);
    }
  };

  const handleUploadFile = async () => {
    if (!file) return;
    setSaving(true);
    try {
      await invoiceService.uploadFile(fileModal, file);
      showToast('Fichier téléchargé');
      setFileModal(null);
      setFile(null);
    } catch {
      showToast('Erreur upload', 'error');
    } finally {
      setSaving(false);
    }
  };

  const filtered = invoices.filter(inv =>
    inv.invoice_number?.toLowerCase().includes(search.toLowerCase())
  );

  const totalAmount   = invoices.reduce((s, i) => s + (parseFloat(i.amount) || 0), 0);
  const paidAmount    = invoices.filter(i => i.status === 'paid').reduce((s, i) => s + (parseFloat(i.amount) || 0), 0);
  const overdueCount  = invoices.filter(i => i.status === 'overdue').length;

  if (loading) return <LoadingState />;
  if (error)   return <ErrorState message={error} />;

  return (
    <div>
      <PageHeader
        title="Factures"
        subtitle="Gérez vos factures clients et fournisseurs"
        actions={
          <Button icon={<Plus size={15} />} onClick={openCreate}>
            Nouvelle facture
          </Button>
        }
      />

      <div className="stats-grid" style={{ gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))' }}>
        <StatCard label="Montant total" value={formatCurrency(totalAmount)}
          icon={<FileText size={18} />} />
        <StatCard label="Montant payé" value={formatCurrency(paidAmount)}
          icon={<CheckCircle size={18} />} color="success" />
        <StatCard label="En retard" value={overdueCount}
          icon={<FileText size={18} />} color="danger" />
      </div>

      <div className="filters-bar">
        <SearchInput placeholder="N° facture..." value={search}
          onChange={e => setSearch(e.target.value)} style={{ width: 220 }} />
        <select className="form-select" style={{ width: 160 }}
          value={filterStatus} onChange={e => setFilter(e.target.value)}>
          <option value="">Tous les statuts</option>
          <option value="draft">Brouillon</option>
          <option value="sent">Envoyée</option>
          <option value="paid">Payée</option>
          <option value="overdue">En retard</option>
          <option value="cancelled">Annulée</option>
        </select>
      </div>

      <Card style={{ padding: 0 }}>
        <Table headers={['N° Facture', 'Montant', 'Émission', 'Échéance', 'Statut', 'Actions']}>
          {filtered.length === 0
            ? <tr><td colSpan={6}><EmptyState message="Aucune facture trouvée" /></td></tr>
            : filtered.map(inv => (
              <tr key={inv.id}>
                <Td>
                  <span style={{ fontWeight: 600, fontFamily: 'var(--font-display)' }}>
                    {inv.invoice_number}
                  </span>
                  {inv.notes && (
                    <p style={{ fontSize: '0.75rem', color: 'var(--text-3)', marginTop: 2 }}>
                      {inv.notes.substring(0, 40)}
                    </p>
                  )}
                </Td>
                <Td className="amount--neutral">{formatCurrency(inv.amount)}</Td>
                <Td style={{ color: 'var(--text-2)', fontSize: '0.8rem' }}>
                  {formatDate(inv.issue_date)}
                </Td>
                <Td style={{ color: 'var(--text-2)', fontSize: '0.8rem' }}>
                  {formatDate(inv.due_date)}
                </Td>
                <Td><Badge variant={inv.status}>{getStatusLabel(inv.status)}</Badge></Td>
                <Td>
                  <div className="action-row">
                    {inv.status !== 'paid' && (
                      <Button variant="ghost" size="sm" icon={<CheckCircle size={13} />}
                        onClick={() => handleMarkPaid(inv.id)} title="Marquer payée"
                        style={{ color: 'var(--success)' }} />
                    )}
                    <Button variant="ghost" size="sm" icon={<Upload size={13} />}
                      onClick={() => { setFileModal(inv.id); setFile(null); }} title="Fichier" />
                    <Button variant="ghost" size="sm" icon={<Pencil size={13} />}
                      onClick={() => openEdit(inv)} />
                    <Button variant="ghost" size="sm" icon={<Trash2 size={13} />}
                      onClick={() => setDeleteId(inv.id)} style={{ color: 'var(--danger)' }} />
                  </div>
                </Td>
              </tr>
            ))
          }
        </Table>
      </Card>

      {/* Fenêtre de saisie */}
      <Modal open={modal} onClose={() => setModal(false)}
        title={editItem ? 'Modifier la facture' : 'Nouvelle facture'}>
        <form onSubmit={handleSave}>
          <div className="form-grid form-grid--2">
            <Input label="Numéro de facture" value={form.invoice_number}
              onChange={e => setForm(p => ({ ...p, invoice_number: e.target.value }))}
              placeholder="FAC-OUAGA-001" required style={{ gridColumn: '1/-1' }} />
            <Input label="Montant" type="number" step="0.01" min="0"
              value={form.amount} onChange={e => setForm(p => ({ ...p, amount: e.target.value }))} required />
            <Select label="Statut" value={form.status}
              onChange={e => setForm(p => ({ ...p, status: e.target.value }))}>
              <option value="draft">Brouillon</option>
              <option value="sent">Envoyée</option>
              <option value="paid">Payée</option>
              <option value="overdue">En retard</option>
              <option value="cancelled">Annulée</option>
            </Select>
            <Input label="Date d'émission" type="date" value={form.issue_date}
              onChange={e => setForm(p => ({ ...p, issue_date: e.target.value }))} required />
            <Input label="Date d'échéance" type="date" value={form.due_date}
              onChange={e => setForm(p => ({ ...p, due_date: e.target.value }))} required />
            <Textarea label="Notes" value={form.notes}
              onChange={e => setForm(p => ({ ...p, notes: e.target.value }))}
              placeholder="Notes..." style={{ gridColumn: '1/-1' }} />
          </div>
          <div style={{ display: 'flex', gap: 10, justifyContent: 'flex-end', marginTop: 20 }}>
            <Button type="button" variant="ghost" onClick={() => setModal(false)}>Annuler</Button>
            <Button type="submit" loading={saving}>{editItem ? 'Mettre à jour' : 'Créer'}</Button>
          </div>
        </form>
      </Modal>

      {/* Fenêtre de téléchargement de fichier */}
      <Modal open={!!fileModal} onClose={() => setFileModal(null)} title="Joindre un fichier" size="sm">
        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          <input type="file" accept=".jpg,.jpeg,.png,.pdf"
            onChange={e => setFile(e.target.files[0])}
            style={{ color: 'var(--text-1)', fontSize: '0.875rem' }} />
          <div style={{ display: 'flex', gap: 10, justifyContent: 'flex-end' }}>
            <Button variant="ghost" onClick={() => setFileModal(null)}>Annuler</Button>
            <Button onClick={handleUploadFile} loading={saving} disabled={!file}>
              Télécharger
            </Button>
          </div>
        </div>
      </Modal>

      <ConfirmDialog open={!!deleteId} onClose={() => setDeleteId(null)}
        onConfirm={handleDelete} loading={deleting}
        message="Supprimer cette facture définitivement ?" />

      {toast && <Toast message={toast.message} type={toast.type} onClose={() => setToast(null)} />}
    </div>
  );
}
