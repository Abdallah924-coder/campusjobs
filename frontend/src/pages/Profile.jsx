import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { Layout, Pill, Section } from '../components/Layout.jsx';
import { api } from '../lib/api.js';

export default function Profile() {
  const { id } = useParams();
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get(`/users/${id}`)
      .then((response) => setProfile(response.data))
      .catch(() => setProfile(null))
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) return <Layout><Section className="min-h-screen pt-28 sm:pt-32"><p className="text-smoke/60">Chargement du profil...</p></Section></Layout>;
  if (!profile) return <Layout><Section className="min-h-screen pt-28 sm:pt-32"><p className="text-smoke/60">Profil introuvable.</p></Section></Layout>;

  return <Layout><Section className="min-h-screen pt-28 sm:pt-32"><div className="glass rounded-lg p-5 sm:p-7"><div className="flex flex-col gap-6 md:flex-row md:items-center"><div className="grid h-24 w-24 place-items-center rounded-lg bg-gradient-to-br from-gold to-violet text-2xl font-semibold text-ink">{profile.fullName?.[0] || 'U'}</div><div><Pill>{profile.badges?.length ? profile.badges.join(' · ') : 'Profil CampusJobs'}</Pill><h1 className="mt-4 text-3xl font-semibold sm:text-4xl">{profile.fullName}</h1><p className="mt-2 text-smoke/65">{profile.city} · {(profile.skills || []).join(' · ') || profile.role}</p></div></div><p className="mt-8 max-w-3xl leading-8 text-smoke/70">{profile.bio || 'Aucune description renseignée.'}</p></div></Section></Layout>;
}
