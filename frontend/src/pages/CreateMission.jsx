import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Layout, Section } from '../components/Layout.jsx';
import { api } from '../lib/api.js';

export default function CreateMission() {
  const navigate = useNavigate();
  const [form, setForm] = useState({
    title: '',
    category: '',
    city: 'Brazzaville',
    budget: '',
    startDate: '',
    endDate: '',
    description: ''
  });
  const [status, setStatus] = useState({ loading: false, error: '' });

  function updateField(event) {
    setForm((current) => ({ ...current, [event.target.name]: event.target.value }));
  }

  async function submit(event) {
    event.preventDefault();
    if (!localStorage.getItem('campusjobs_token')) {
      navigate('/login');
      return;
    }

    setStatus({ loading: true, error: '' });
    try {
      const payload = {
        ...form,
        budget: Number(form.budget),
        deadline: form.endDate || undefined
      };
      await api.post('/missions', payload);
      navigate('/missions');
    } catch (error) {
      setStatus({
        loading: false,
        error: error.response?.data?.message || 'Impossible de publier la mission.'
      });
    }
  }

  return (
    <Layout>
      <Section className="min-h-screen pt-28 sm:pt-32">
        <p className="text-gold">Nouvelle mission</p>
        <h1 className="mt-3 text-3xl font-semibold sm:text-4xl">Publier une mission</h1>
        <form className="glass mt-8 grid max-w-3xl gap-4 rounded-lg p-5 sm:p-6" onSubmit={submit}>
          <input className="rounded-md border border-white/10 bg-white/5 px-4 py-3 outline-none" name="title" placeholder="Titre de la mission" value={form.title} onChange={updateField} required />
          <div className="grid gap-4 sm:grid-cols-2">
            <input className="rounded-md border border-white/10 bg-white/5 px-4 py-3 outline-none" name="category" placeholder="Catégorie" value={form.category} onChange={updateField} required />
            <select className="rounded-md border border-white/10 bg-carbon px-4 py-3 outline-none" name="city" value={form.city} onChange={updateField}>
              <option value="Brazzaville">Brazzaville</option>
              <option value="Pointe-Noire">Pointe-Noire</option>
            </select>
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <input className="rounded-md border border-white/10 bg-white/5 px-4 py-3 outline-none" name="budget" placeholder="Budget FCFA" type="number" min="1" value={form.budget} onChange={updateField} required />
            <input className="rounded-md border border-white/10 bg-white/5 px-4 py-3 outline-none" name="startDate" type="date" value={form.startDate} onChange={updateField} required />
          </div>
          <input className="rounded-md border border-white/10 bg-white/5 px-4 py-3 outline-none" name="endDate" type="date" value={form.endDate} onChange={updateField} required />
          <textarea className="min-h-36 rounded-md border border-white/10 bg-white/5 px-4 py-3 outline-none" name="description" placeholder="Description détaillée" value={form.description} onChange={updateField} required />
          <button className="rounded-md bg-gold px-4 py-3 font-semibold text-ink disabled:cursor-not-allowed disabled:opacity-60" disabled={status.loading} type="submit">
            {status.loading ? 'Publication...' : 'Publier la mission'}
          </button>
          {status.error && <p className="rounded-md bg-red-500/10 p-3 text-sm text-red-200">{status.error}</p>}
        </form>
      </Section>
    </Layout>
  );
}
