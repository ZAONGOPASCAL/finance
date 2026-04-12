import { useState } from 'react';
import { Link } from 'react-router-dom';
import { TrendingUp } from 'lucide-react';
import { useAuth } from '../hooks/useAuth';
import { Button, Input } from '../components/ui';

export default function RegisterPage() {
  const { register } = useAuth();
  const [form, setForm] = useState({
    name: '', email: '', password: '', password_confirmation: '',
    company_name: '',
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleChange = e =>
    setForm(prev => ({ ...prev, [e.target.name]: e.target.value }));

  const handleSubmit = async e => {
    e.preventDefault();
    setError('');
    if (form.password !== form.password_confirmation) {
      setError('Les mots de passe ne correspondent pas');
      return;
    }
    setLoading(true);
    try {
      await register(form);
    } catch (err) {
      const errors = err.response?.data?.errors;
      if (errors) {
        setError(Object.values(errors).flat().join(' '));
      } else {
        setError(err.response?.data?.message || 'Erreur lors de la création du compte');
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-page">
      <div className="auth-card card">
        <div className="auth-logo">
          <TrendingUp size={26} />
          Finance
        </div>
        <h1 className="auth-title">Créer un compte</h1>
        <p className="auth-subtitle">Rejoignez Finance pour gérer vos finances.</p>

        {error && <div className="auth-error" style={{ marginBottom: 16 }}>{error}</div>}

        <form className="auth-form" onSubmit={handleSubmit}>
          <Input label="Nom complet" name="name" value={form.name}
            onChange={handleChange} placeholder="Awa Ouédraogo" required />
          <Input label="Entreprise" name="company_name" value={form.company_name}
            onChange={handleChange} placeholder="FasoTech SARL" required />
          <Input label="Email" type="email" name="email" value={form.email}
            onChange={handleChange} placeholder="awa.ouedraogo@example.bf" required />
          <Input label="Mot de passe" type="password" name="password"
            value={form.password} onChange={handleChange} placeholder="••••••••" required />
          <Input label="Confirmer le mot de passe" type="password"
            name="password_confirmation" value={form.password_confirmation}
            onChange={handleChange} placeholder="••••••••" required />
          <Button type="submit" loading={loading} style={{ width: '100%', justifyContent: 'center' }}>
            Créer mon compte
          </Button>
        </form>

        <div className="auth-footer">
          Déjà un compte ?{' '}
          <Link to="/login">Se connecter</Link>
        </div>
      </div>
    </div>
  );
}
