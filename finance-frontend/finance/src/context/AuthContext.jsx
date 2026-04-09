import { createContext, useState, useEffect, useCallback } from 'react';
import api from '../services/api';

export const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  // 🔄 Vérifier utilisateur connecté
  useEffect(() => {
    const token = localStorage.getItem('finance_token');
    console.log('Token dans localStorage:', token ? 'présent' : 'absent');

    if (token) {
      api.defaults.headers.common['Authorization'] = `Bearer ${token}`;
      console.log('Envoi requête /me avec token');

      api.get('/me') // ✅ Laravel
        .then(res => {
          console.log('Réponse /me succès:', res.data);
          setUser(res.data.data);
        })
        .catch((error) => {
          console.error('Erreur /me:', error.response?.data || error.message);
          localStorage.removeItem('finance_token');
          delete api.defaults.headers.common['Authorization'];
          setUser(null);
        })
        .finally(() => setLoading(false));
    } else {
      console.log('Pas de token, utilisateur non connecté');
      setLoading(false);
    }
  }, []);

  // 🔐 LOGIN
  const login = useCallback(async (email, password) => {
    try {
      console.log('Tentative de connexion avec:', email);
      const res = await api.post('/login', { email, password }); // ✅ Laravel
      console.log('Réponse login:', res.data);

      const token = res.data.data?.token;

      if (!token) {
        throw new Error('Token manquant dans la réponse');
      }

      localStorage.setItem('finance_token', token);
      api.defaults.headers.common['Authorization'] = `Bearer ${token}`;

      // 🔥 récupérer user après login
      const userRes = await api.get('/me');
      console.log('Réponse /me:', userRes.data);
      setUser(userRes.data.data);

      return userRes.data.data;

    } catch (error) {
      console.error("Erreur login:", error.response?.data || error.message);
      throw error;
    }
  }, []);

  // 📝 REGISTER
  const register = useCallback(async (data) => {
    const res = await api.post('/register', data); // ✅ Laravel

    const token = res.data.data?.token;

    localStorage.setItem('finance_token', token);
    api.defaults.headers.common['Authorization'] = `Bearer ${token}`;

    const userRes = await api.get('/me');
    setUser(userRes.data.data);

    return userRes.data.data;
  }, []);

  // 🔓 LOGOUT
  const logout = useCallback(async () => {
    try {
      await api.post('/logout'); // ✅ Laravel
    } catch {}

    localStorage.removeItem('finance_token');
    delete api.defaults.headers.common['Authorization'];
    setUser(null);
  }, []);

  return (
    <AuthContext.Provider value={{ user, loading, login, register, logout }}>
      {children}
    </AuthContext.Provider>
  );
}
