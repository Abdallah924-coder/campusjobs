import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Layout } from '../components/Layout.jsx';
import { AuthShell } from './Login.jsx';
import { api } from '../lib/api.js';
import { dashboardPath } from '../lib/auth.js';

export default function Register() {
  const navigate = useNavigate();
  const [form, setForm] = useState({
    fullName: '',
    email: '',
    phoneWhatsApp: '',
    role: 'student',
    city: 'Brazzaville',
    skills: '',
    password: ''
  });
  const [status, setStatus] = useState({ loading: false, message: '', error: '' });

  function updateField(event) {
    setForm((current) => ({ ...current, [event.target.name]: event.target.value }));
  }

  async function submit(event) {
    event.preventDefault();
    setStatus({ loading: true, message: '', error: '' });

    try {
      const payload = {
        ...form,
        skills: form.skills.split(',').map((skill) => skill.trim()).filter(Boolean)
      };
      const { data } = await api.post('/auth/register', payload);
      localStorage.setItem('campusjobs_token', data.token);
      localStorage.setItem('campusjobs_user', JSON.stringify(data.user));
      navigate(dashboardPath(data.user.role), { replace: true });
    } catch (error) {
      setStatus({
        loading: false,
        message: '',
        error: error.response?.data?.message || 'Inscription impossible. Vérifiez les informations.'
      });
    }
  }

  return (
    <Layout>
      <AuthShell title="Créer un compte" onSubmit={submit} status={status}>
        <input name="fullName" placeholder="Nom complet" value={form.fullName} onChange={updateField} required />
        <input name="email" placeholder="Email" type="email" value={form.email} onChange={updateField} required />
        <input name="phoneWhatsApp" placeholder="Téléphone WhatsApp" value={form.phoneWhatsApp} onChange={updateField} required />
        <select name="role" value={form.role} onChange={updateField}>
          <option value="student">Étudiant / Talent</option>
          <option value="client">Client particulier</option>
          <option value="company">Entreprise</option>
        </select>
        <select name="city" value={form.city} onChange={updateField}>
          <option value="Brazzaville">Brazzaville</option>
          <option value="Pointe-Noire">Pointe-Noire</option>
        </select>
        <input name="skills" placeholder="Compétences: design, web, rédaction..." value={form.skills} onChange={updateField} />
        <input name="password" placeholder="Mot de passe, minimum 8 caractères" type="password" minLength="8" value={form.password} onChange={updateField} required />
        <button disabled={status.loading} type="submit">{status.loading ? 'Création...' : 'Créer mon espace'}</button>
      </AuthShell>
    </Layout>
  );
}
