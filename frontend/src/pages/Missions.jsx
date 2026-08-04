import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Layout, Pill, Section } from '../components/Layout.jsx';
import { api } from '../lib/api.js';

export default function Missions() {
  const [missions, setMissions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    api.get('/missions')
      .then((response) => {
        setMissions(response.data);
        setError('');
      })
      .catch((requestError) => {
        setMissions([]);
        setError(requestError.response?.data?.message || 'Impossible de charger les missions.');
      })
      .finally(() => setLoading(false));
  }, []);

  return <Layout><Section className="min-h-screen pt-28 sm:pt-32"><Pill>Marketplace</Pill><h1 className="mt-4 text-3xl font-semibold leading-tight sm:text-4xl">Missions à Brazzaville et Pointe-Noire</h1><div className="mt-8 grid gap-4 md:grid-cols-3">{loading ? <Empty text="Chargement des missions..." /> : missions.length ? missions.map((m) => <div key={m._id} className="glass rounded-lg p-5"><p className="text-xs text-gold">{m.category}</p><h2 className="mt-2 text-lg font-semibold sm:text-xl">{m.title}</h2><p className="mt-5 text-xl font-semibold sm:text-2xl">{Number(m.budget || 0).toLocaleString('fr-FR')} FCFA</p><p className="mt-3 text-sm text-smoke/60">{m.city} · {m.candidatesCount || 0} candidats</p><Link to={`/mission/${m._id}`} className="mt-6 block w-full rounded-md bg-white px-4 py-3 text-center font-semibold text-ink">Voir et postuler</Link></div>) : <Empty text={error || 'Aucune mission publiée pour le moment.'} />}</div></Section></Layout>;
}

function Empty({ text }) {
  return <div className="glass rounded-lg p-6 text-sm text-smoke/65 md:col-span-3">{text}</div>;
}
