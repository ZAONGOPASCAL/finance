import { useState, useEffect, useCallback } from 'react';
import { Plus, Pencil, Trash2, ArrowUpRight, ArrowDownRight, Upload } from 'lucide-react';
import { transactionService, categoryService } from '../services/api';
import {
  PageHeader, Button, Card, Table, Td, Badge, Modal, Input, Select,
  SearchInput, LoadingState, EmptyState, ErrorState, ConfirmDialog, Toast
} from '../components/ui';
import { formatCurrency, formatDate, formatDateInput, getStatusLabel } from '../utils/helpers';

const EMPTY_FORM = {
  type: 'expense', amount: '', description: '', category_id: '',
  date: formatDateInput(new Date()), payment_method: 'cash',
};

export default function TransactionsPage() {
  const [transactions, setTransactions] = useState([]);
  const [categories, setCategories]     = useState([]);
  const [loading, setLoading]           = useState(true);
  const [error, setError]               = useState('');
  const [search, setSearch]             = useState('');
  const [filterType, setFilterType]     = useState('');
  const [modal, setModal]               = useState(false);
  const [editItem, setEditItem]         = useState(null);
  const [form, setForm]                 = useState(EMPTY_FORM);
  const [saving, setSaving]             = useState(false);
  const [deleteId, setDeleteId]         = useState(null);
  const [deleting, setDeleting]         = useState(false);
  const [toast, setToast]               = useState(null);
  const [receiptModal, setReceiptModal] = useState(null);
  const [receiptFile, setReceiptFile]   = useState(null);

  const showToast = (message, type = 'success') => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 3500);
  };

  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      const params = {};
      if (filterType) params.type = filterType;
      const [txRes, catRes] = await Promise.all([
        transactionService.getAll(params),
        categoryService.getAll(),
      ]);
      setTransactions(txRes.data?.data || txRes.data || []);
      setCategories(catRes.data?.data?.data || catRes.data?.data || []);
    } catch {
      setError('Erreur de chargement des transactions');
    } finally {
      setLoading(false);
    }
  }, [filterType]);

  useEffect(() => { loadData(); }, [loadData]);

  const openCreate = () => {
    setEditItem(null);
    setForm(EMPTY_FORM);
    setModal(true);
  };

  const openEdit = (tx) => {
    setEditItem(tx);
    setForm({
      type: tx.type, amount: tx.amount, description: tx.description,
      category_id: tx.category_id, date: formatDateInput(tx.date),
      payment_method: tx.payment_method || 'cash',
    });
    setModal(true);
  };

  const handleSave = async e => {
    e.preventDefault();
    setSaving(true);
    try {
      if (editItem) {
        await transactionService.update(editItem.id, form);
        showToast('Transaction mise à jour');
      } else {
        await transactionService.create(form);
        showToast('Transaction créée');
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
      await transactionService.delete(deleteId);
      showToast('Transaction supprimée');
      setDeleteId(null);
      loadData();
    } catch {
      showToast('Erreur lors de la suppression', 'error');
    } finally {
      setDeleting(false);
    }
  };

  const handleUploadReceipt = async () => {
    if (!receiptFile) return;
    setSaving(true);
    try {
      await transactionService.uploadReceipt(receiptModal, receiptFile);
      showToast('Reçu téléchargé');
      setReceiptModal(null);
      setReceiptFile(null);
    } catch {
      showToast('Erreur upload', 'error');
    } finally {
      setSaving(false);
    }
  };

  const filtered = transactions.filter(tx =>
    tx.description?.toLowerCase().includes(search.toLowerCase())
  );

  if (loading) return <LoadingState />;
  if (error)   return <ErrorState message={error} />;

  return (
    <div>
      <PageHeader
        title="Transactions"
        subtitle="Gérez vos revenus et dépenses"
        actions={
          <Button icon={<Plus size={15} />} onClick={openCreate}>
            Nouvelle transaction
          </Button>
        }
      />

      <div className="filters-bar">
        <SearchInput
          placeholder="Rechercher..."
          value={search}
          onChange={e => setSearch(e.target.value)}
          style={{ width: 220 }}
        />
        <select className="form-select" style={{ width: 160 }}
          value={filterType} onChange={e => setFilterType(e.target.value)}>
          <option value="">Tous les types</option>
          <option value="income">Revenus</option>
          <option value="expense">Dépenses</option>
        </select>
      </div>

      <Card style={{ padding: 0 }}>
        <Table headers={['Type', 'Description', 'Catégorie', 'Montant', 'Date', 'Paiement', 'Actions']}>
          {filtered.length === 0
            ? <tr><td colSpan={7}><EmptyState message="Aucune transaction trouvée" /></td></tr>
            : filtered.map(tx => (
              <tr key={tx.id}>
                <Td>
                  <Badge variant={tx.type}>{getStatusLabel(tx.type)}</Badge>
                </Td>
                <Td>{tx.description}</Td>
                <Td style={{ color: 'var(--text-2)', fontSize: '0.8rem' }}>
                  {tx.category?.name || '—'}
                </Td>
                <Td>
                  <span className={`amount--${tx.type}`}>
                    {tx.type === 'income' ? '+' : '-'}{formatCurrency(tx.amount)}
                  </span>
                </Td>
                <Td style={{ color: 'var(--text-2)', fontSize: '0.8rem' }}>
                  {formatDate(tx.date)}
                </Td>
                <Td style={{ color: 'var(--text-2)', fontSize: '0.8rem', textTransform: 'capitalize' }}>
                  {tx.payment_method}
                </Td>
                <Td>
                  <div className="action-row">
                    <Button variant="ghost" size="sm" icon={<Upload size={13} />}
                      onClick={() => setReceiptModal(tx.id)} title="Reçu" />
                    <Button variant="ghost" size="sm" icon={<Pencil size={13} />}
                      onClick={() => openEdit(tx)} />
                    <Button variant="ghost" size="sm" icon={<Trash2 size={13} />}
                      onClick={() => setDeleteId(tx.id)}
                      style={{ color: 'var(--danger)' }} />
                  </div>
                </Td>
              </tr>
            ))
          }
        </Table>
      </Card>

      {/* Fenêtre de saisie */}
      <Modal open={modal} onClose={() => setModal(false)}
        title={editItem ? 'Modifier la transaction' : 'Nouvelle transaction'}>
        <form onSubmit={handleSave}>
          <div className="form-grid form-grid--2">
            <Select label="Type" value={form.type}
              onChange={e => setForm(p => ({ ...p, type: e.target.value }))}>
              <option value="income">Revenu</option>
              <option value="expense">Dépense</option>
            </Select>
            <Input label="Montant" type="number" step="0.01" min="0"
              value={form.amount} onChange={e => setForm(p => ({ ...p, amount: e.target.value }))}
              placeholder="0" required />
            <Input label="Description" value={form.description}
              onChange={e => setForm(p => ({ ...p, description: e.target.value }))}
              placeholder="Ex: Vente de beurre de karité..." required style={{ gridColumn: '1/-1' }} />
            <Select label="Catégorie" value={form.category_id}
              onChange={e => setForm(p => ({ ...p, category_id: e.target.value }))} required>
              <option value="">— Choisir —</option>
              {categories.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
            </Select>
            <Select label="Mode de paiement" value={form.payment_method}
              onChange={e => setForm(p => ({ ...p, payment_method: e.target.value }))}>
              <option value="cash">Espèces</option>
              <option value="bank_transfer">Virement</option>
              <option value="mobile_money">Mobile Money</option>
              <option value="check">Chèque</option>
              <option value="card">Carte</option>
            </Select>
            <Input label="Date" type="date" value={form.date}
              onChange={e => setForm(p => ({ ...p, date: e.target.value }))} required />
          </div>
          <div style={{ display: 'flex', gap: 10, justifyContent: 'flex-end', marginTop: 20 }}>
            <Button type="button" variant="ghost" onClick={() => setModal(false)}>Annuler</Button>
            <Button type="submit" loading={saving}>
              {editItem ? 'Mettre à jour' : 'Créer'}
            </Button>
          </div>
        </form>
      </Modal>

      {/* Fenêtre de téléchargement du reçu */}
      <Modal open={!!receiptModal} onClose={() => setReceiptModal(null)} title="Télécharger le reçu" size="sm">
        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          <input type="file" accept=".jpg,.jpeg,.png,.pdf"
            onChange={e => setReceiptFile(e.target.files[0])}
            style={{ color: 'var(--text-1)', fontSize: '0.875rem' }} />
          <div style={{ display: 'flex', gap: 10, justifyContent: 'flex-end' }}>
            <Button variant="ghost" onClick={() => setReceiptModal(null)}>Annuler</Button>
            <Button onClick={handleUploadReceipt} loading={saving} disabled={!receiptFile}>
              Télécharger
            </Button>
          </div>
        </div>
      </Modal>

      {/* Confirmation de suppression */}
      <ConfirmDialog open={!!deleteId} onClose={() => setDeleteId(null)}
        onConfirm={handleDelete} loading={deleting}
        message="Supprimer cette transaction définitivement ?" />

      {toast && <Toast message={toast.message} type={toast.type} onClose={() => setToast(null)} />}
    </div>
  );
}
