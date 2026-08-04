import { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { Layout } from '../components/Layout.jsx';
import { api } from '../lib/api.js';
import { AuthShell } from './Login.jsx';

export default function ResetPassword() {
  const { token } = useParams();
  const [password, setPassword] = useState('');
  const [status, setStatus] = useState({ loading: false, message: '', error: '' });

  async function submit(event) {
    event.preventDefault();
    setStatus({ loading: true, message: '', error: '' });
    try {
      const { data } = await api.post(`/auth/reset-password/${token}`, { password });
      setStatus({ loading: false, message: data.message, error: '' });
    } catch (error) {
      setStatus({ loading: false, message: '', error: error.response?.data?.message || 'Lien invalide ou expiré.' });
    }
  }

  return (
    <Layout>
      <AuthShell title="Nouveau mot de passe" onSubmit={submit} status={status}>
        <input name="password" placeholder="Nouveau mot de passe" type="password" minLength="8" value={password} onChange={(event) => setPassword(event.target.value)} required />
        <button disabled={status.loading} type="submit">{status.loading ? 'Mise à jour...' : 'Changer le mot de passe'}</button>
        <Link className="block text-center text-sm text-smoke/70" to="/login">Se connecter</Link>
      </AuthShell>
    </Layout>
  );
}
