import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Layout } from '../components/Layout.jsx';
import { api } from '../lib/api.js';
import { dashboardPath } from '../lib/auth.js';

export default function Login() {
  const navigate = useNavigate();
  const [form, setForm] = useState({ email: '', password: '' });
  const [status, setStatus] = useState({ loading: false, message: '', error: '' });

  function updateField(event) {
    setForm((current) => ({ ...current, [event.target.name]: event.target.value }));
  }

  async function submit(event) {
    event.preventDefault();
    setStatus({ loading: true, message: '', error: '' });

    try {
      const { data } = await api.post('/auth/login', form);
      localStorage.setItem('campusjobs_token', data.token);
      localStorage.setItem('campusjobs_user', JSON.stringify(data.user));
      navigate(dashboardPath(data.user.role), { replace: true });
    } catch (error) {
      setStatus({
        loading: false,
        message: '',
        error: error.response?.data?.message || 'Connexion impossible. Vérifiez vos identifiants.'
      });
    }
  }

  return (
    <Layout>
      <AuthShell title="Connexion" onSubmit={submit} status={status}>
        <input name="email" placeholder="Email" type="email" value={form.email} onChange={updateField} required />
        <input name="password" placeholder="Mot de passe" type="password" value={form.password} onChange={updateField} required />
        <button disabled={status.loading} type="submit">{status.loading ? 'Connexion...' : 'Se connecter'}</button>
        <Link className="block text-center text-sm text-smoke/70" to="/forgot-password">Mot de passe oublié ?</Link>
      </AuthShell>
    </Layout>
  );
}

export function AuthShell({ title, children, onSubmit, status }) {
  return (
    <div className="mx-auto flex min-h-screen max-w-md flex-col justify-center px-4 pt-20">
      <form className="glass rounded-lg p-6 shadow-luxe" onSubmit={onSubmit}>
        <h1 className="text-3xl font-semibold">{title}</h1>
        <div className="mt-6 space-y-3 [&_button]:w-full [&_button]:rounded-md [&_button]:bg-gold [&_button]:px-4 [&_button]:py-3 [&_button]:font-semibold [&_button]:text-ink [&_button:disabled]:cursor-not-allowed [&_button:disabled]:opacity-60 [&_input]:w-full [&_input]:rounded-md [&_input]:border [&_input]:border-white/10 [&_input]:bg-white/5 [&_input]:px-4 [&_input]:py-3 [&_input]:outline-none [&_select]:w-full [&_select]:rounded-md [&_select]:border [&_select]:border-white/10 [&_select]:bg-carbon [&_select]:px-4 [&_select]:py-3">
          {children}
        </div>
        {status?.error && <p className="mt-4 rounded-md border border-red-400/30 bg-red-500/10 p-3 text-sm text-red-200">{status.error}</p>}
        {status?.message && <p className="mt-4 rounded-md border border-emerald-400/30 bg-emerald-500/10 p-3 text-sm text-emerald-200">{status.message}</p>}
      </form>
    </div>
  );
}
