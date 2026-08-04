import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Layout } from '../components/Layout.jsx';
import { api } from '../lib/api.js';
import { AuthShell } from './Login.jsx';

export default function ForgotPassword() {
  const [email, setEmail] = useState('');
  const [status, setStatus] = useState({ loading: false, message: '', error: '' });

  async function submit(event) {
    event.preventDefault();
    setStatus({ loading: true, message: '', error: '' });
    try {
      const { data } = await api.post('/auth/forgot-password', { email });
      setStatus({ loading: false, message: data.message, error: '' });
    } catch (error) {
      setStatus({ loading: false, message: '', error: error.response?.data?.message || 'Demande impossible.' });
    }
  }

  return (
    <Layout>
      <AuthShell title="Mot de passe oublié" onSubmit={submit} status={status}>
        <input name="email" placeholder="Email du compte" type="email" value={email} onChange={(event) => setEmail(event.target.value)} required />
        <button disabled={status.loading} type="submit">{status.loading ? 'Envoi...' : 'Recevoir le lien'}</button>
        <Link className="block text-center text-sm text-smoke/70" to="/login">Retour connexion</Link>
      </AuthShell>
    </Layout>
  );
}
