export function formatCurrency(amount, currency = 'XOF') {
  return new Intl.NumberFormat('fr-FR', {
    style: 'currency',
    currency,
    minimumFractionDigits: 0,
  }).format(amount ?? 0);
}

export function formatDate(date) {
  if (!date) return '—';
  return new Intl.DateTimeFormat('fr-FR', {
    day: '2-digit', month: 'short', year: 'numeric',
  }).format(new Date(date));
}

export function formatDateInput(date) {
  if (!date) return '';
  return new Date(date).toISOString().split('T')[0];
}

export function cn(...classes) {
  return classes.filter(Boolean).join(' ');
}

export function getStatusColor(status) {
  const map = {
    paid: 'status-paid',
    pending: 'status-pending',
    overdue: 'status-overdue',
    draft: 'status-draft',
    sent: 'status-sent',
    cancelled: 'status-cancelled',
    partial: 'status-partial',
    income: 'status-income',
    expense: 'status-expense',
  };
  return map[status] || 'status-default';
}

export function getStatusLabel(status) {
  const map = {
    paid: 'Payé',
    pending: 'En attente',
    overdue: 'En retard',
    draft: 'Brouillon',
    sent: 'Envoyée',
    cancelled: 'Annulée',
    partial: 'Partiel',
    income: 'Revenu',
    expense: 'Dépense',
    completed: 'Terminée',
    receivable: 'À recevoir',
    payable: 'À payer',
  };
  return map[status] || status;
}

export function downloadBlob(blob, filename) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}
