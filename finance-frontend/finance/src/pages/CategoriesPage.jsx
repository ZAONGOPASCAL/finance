import { useState, useEffect, useCallback } from 'react';
import { Plus, Pencil, Trash2, Tag } from 'lucide-react';
import { categoryService } from '../services/api';
import {
  PageHeader, Button, Card, Table, Td, Modal, Input, Select, Textarea,
  SearchInput, LoadingState, EmptyState, ErrorState, ConfirmDialog, Toast
} from '../components/ui';
import { formatCurrency } from '../utils/helpers';

const COLORS = [
  '#6c8eff', '#34d399', '#fbbf24', '#f87171', '#a78bfa',
  '#fb923c', '#38bdf8', '#f472b6', '#4ade80', '#e879f9',
];

const EMPTY_FORM = { name: '', type: 'expense', color: COLORS[0], budget: '', description: '' };

export default function CategoriesPage() {
  const [categories, setCategories] = useState([]);
  const [loading, setLoading]       = useState(true);
  const [error, setError]           = useState('');
  const [search, setSearch]         = useState('');
  const [modal, setModal]           = useState(false);
  const [editItem, setEditItem]     = useState(null);
  const [form, setForm]             = useState(EMPTY_FORM);
  const [saving, setSaving]         = useState(false);
  const [deleteId, setDeleteId]     = useState(null);
  const [deleting, setDeleting]     = useState(false);
  const [toast, setToast]           = useState(null);

  const showToast = (msg, type = 'success') => {
    setToast({ message: msg, type });
    setTimeout(() => setToast(null), 3500);
  };

  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      const res = await categoryService.getAll();
      setCategories(res.data.data || []);
    } catch {
      setError('Erreur de chargement des catégories');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { loadData(); }, [loadData]);

  const openCreate = () => {
    setEditItem(null);
    setForm(EMPTY_FORM);
    setModal(true);
  };

  const openEdit = (c) => {
    setEditItem(c);
    setForm({
      name: c.name, type: c.type || 'expense',
      color: c.color || COLORS[0], budget: c.budget || '',
      description: c.description || '',
    });
    setModal(true);
  };

  const handleSave = async e => {
    e.preventDefault();
    setSaving(true);
    try {
      if (editItem) {
        await categoryService.update(editItem.id, form);
        showToast('Catégorie mise à jour');
      } else {
        await categoryService.create(form);
        showToast('Catégorie créée');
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
      await categoryService.delete(deleteId);
      showToast('Catégorie supprimée');
      setDeleteId(null);
      loadData();
    } catch {
      showToast('Erreur suppression', 'error');
    } finally {
      setDeleting(false);
    }
  };

  const filtered = categories.filter(c =>
    c.name?.toLowerCase().includes(search.toLowerCase())
  );

  if (loading) return <LoadingState />;
  if (error)   return <ErrorState message={error} />;

  return (
    <div>
      <PageHeader
        title="Catégories"
        subtitle="Organisez vos transactions par catégorie"
        actions={
          <Button icon={<Plus size={15} />} onClick={openCreate}>
            Nouvelle catégorie
          </Button>
        }
      />

      <div className="filters-bar">
        <SearchInput placeholder="Rechercher..." value={search}
          onChange={e => setSearch(e.target.value)} style={{ width: 220 }} />
      </div>

      {/* Vue en grille */}
      {filtered.length === 0 ? (
        <Card><EmptyState message="Aucune catégorie" icon={<Tag size={40} />} /></Card>
      ) : (
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))',
          gap: 14, marginBottom: 24
        }}>
          {filtered.map(cat => (
            <Card key={cat.id} style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
              <div style={{
                width: 44, height: 44, borderRadius: 10,
                background: `${cat.color || COLORS[0]}22`,
                border: `2px solid ${cat.color || COLORS[0]}44`,
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                flexShrink: 0,
              }}>
                <Tag size={18} style={{ color: cat.color || COLORS[0] }} />
              </div>
              <div style={{ flex: 1, minWidth: 0 }}>
                <p style={{ fontWeight: 600, fontSize: '0.9rem' }}>{cat.name}</p>
                <p style={{ fontSize: '0.75rem', color: 'var(--text-3)', marginTop: 2, textTransform: 'capitalize' }}>
                  {cat.type === 'income' ? 'Revenu' : 'Dépense'}
                  {cat.budget ? ` · Budget: ${formatCurrency(cat.budget)}` : ''}
                </p>
              </div>
              <div className="action-row">
                <Button variant="ghost" size="sm" icon={<Pencil size={13} />}
                  onClick={() => openEdit(cat)} />
                <Button variant="ghost" size="sm" icon={<Trash2 size={13} />}
                  onClick={() => setDeleteId(cat.id)} style={{ color: 'var(--danger)' }} />
              </div>
            </Card>
          ))}
        </div>
      )}

      {/* Fenêtre de saisie */}
      <Modal open={modal} onClose={() => setModal(false)}
        title={editItem ? 'Modifier la catégorie' : 'Nouvelle catégorie'}>
        <form onSubmit={handleSave}>
          <div className="form-grid" style={{ gap: 16 }}>
            <Input label="Nom" value={form.name}
              onChange={e => setForm(p => ({ ...p, name: e.target.value }))}
              placeholder="Ex: Alimentation" required />
            <Select label="Type" value={form.type}
              onChange={e => setForm(p => ({ ...p, type: e.target.value }))}>
              <option value="expense">Dépense</option>
              <option value="income">Revenu</option>
            </Select>
            <Input label="Budget mensuel (optionnel)" type="number" step="0.01" min="0"
              value={form.budget} onChange={e => setForm(p => ({ ...p, budget: e.target.value }))}
              placeholder="0" />
            <div className="form-field">
              <label className="form-label">Couleur</label>
              <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                {COLORS.map(c => (
                  <button key={c} type="button"
                    onClick={() => setForm(p => ({ ...p, color: c }))}
                    style={{
                      width: 28, height: 28, borderRadius: 6, background: c,
                      border: form.color === c ? '3px solid white' : '2px solid transparent',
                      cursor: 'pointer', outline: form.color === c ? `2px solid ${c}` : 'none',
                    }} />
                ))}
              </div>
            </div>
            <Textarea label="Description" value={form.description}
              onChange={e => setForm(p => ({ ...p, description: e.target.value }))}
              placeholder="Description..." />
          </div>
          <div style={{ display: 'flex', gap: 10, justifyContent: 'flex-end', marginTop: 20 }}>
            <Button type="button" variant="ghost" onClick={() => setModal(false)}>Annuler</Button>
            <Button type="submit" loading={saving}>{editItem ? 'Mettre à jour' : 'Créer'}</Button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog open={!!deleteId} onClose={() => setDeleteId(null)}
        onConfirm={handleDelete} loading={deleting}
        message="Supprimer cette catégorie ? Les transactions associées ne seront pas supprimées." />

      {toast && <Toast message={toast.message} type={toast.type} onClose={() => setToast(null)} />}
    </div>
  );
}
