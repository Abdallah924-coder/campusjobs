import { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { Layout, Section } from '../components/Layout.jsx';
import { api } from '../lib/api.js';
import { getStoredUser } from '../lib/auth.js';
import { useSearchParams, useNavigate as useNav } from 'react-router-dom';

export default function MissionDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [, setSearchParams] = useSearchParams();
  const [mission, setMission] = useState(null);
  const [loading, setLoading] = useState(true);
  const [application, setApplication] = useState({ message: '', proposedPrice: '' });
  const [applications, setApplications] = useState([]);
  const [status, setStatus] = useState({ loading: false, message: '', error: '' });
  const [user] = useState(() => getStoredUser());

  useEffect(() => {
    api.get(`/missions/${id}`)
      .then((response) => setMission(response.data))
      .catch(() => setMission(null))
      .finally(() => setLoading(false));
  }, [id]);

  useEffect(() => {
    if (!user || !mission) return;
    const isOwner = mission.client?._id === user._id || mission.client === user._id || user.role === 'admin';
    if (!isOwner) return;
    api.get(`/missions/${id}/applications`).then((response) => setApplications(response.data)).catch(() => setApplications([]));
  }, [id, mission, user]);

  const commission = useMemo(() => {
    const budget = Number(mission?.budget || 0);
    const fee = Math.round(budget * 0.15);
    return { fee, net: budget - fee };
  }, [mission]);

  function updateApplication(event) {
    setApplication((current) => ({ ...current, [event.target.name]: event.target.value }));
  }

  async function submitApplication(event) {
    event.preventDefault();
    if (!localStorage.getItem('campusjobs_token')) {
      navigate('/login');
      return;
    }

    setStatus({ loading: true, message: '', error: '' });
    try {
      await api.post(`/missions/${id}/apply`, {
        message: application.message,
        proposedPrice: Number(application.proposedPrice || mission.budget)
      });
      setStatus({ loading: false, message: 'Candidature envoyée au client.', error: '' });
    } catch (error) {
      setStatus({
        loading: false,
        message: '',
        error: error.response?.data?.message || 'Impossible d’envoyer la candidature.'
      });
    }
  }

  async function missionAction(path, successMessage) {
    if (!localStorage.getItem('campusjobs_token')) {
      navigate('/login');
      return;
    }
    setStatus({ loading: true, message: '', error: '' });
    try {
      const { data } = await api.post(`/missions/${id}/${path}`);
      setMission(data);
      setStatus({ loading: false, message: successMessage, error: '' });
    } catch (error) {
      setStatus({ loading: false, message: '', error: error.response?.data?.message || 'Action impossible.' });
    }
  }

  async function acceptApplication(applicationId) {
    setStatus({ loading: true, message: '', error: '' });
    try {
      const { data } = await api.post(`/missions/${id}/accept/${applicationId}`);
      setMission(data.mission);
      setStatus({ loading: false, message: 'Candidature acceptée. La conversation est ouverte.', error: '' });
    } catch (error) {
      setStatus({ loading: false, message: '', error: error.response?.data?.message || 'Acceptation impossible.' });
    }
  }

  async function openConversation() {
    if (!localStorage.getItem('campusjobs_token')) {
      navigate('/login');
      return;
    }
    try {
      const participantId = isOwner ? (mission.selectedTalent?._id || mission.selectedTalent) : (mission.client?._id || mission.client);
      if (!participantId) {
        setStatus({ loading: false, message: '', error: 'Impossible de trouver l’autre participant.' });
        return;
      }
      const { data } = await api.post('/conversations', { participantIds: [participantId], mission: id });
      const convId = data._id || data.conversation?._id;
      if (convId) {
        // navigate to messages and request the conversation to be selected
        navigate(`/messages?conversation=${convId}`);
      } else {
        navigate('/messages');
      }
    } catch (error) {
      setStatus({ loading: false, message: '', error: error.response?.data?.message || 'Impossible d’ouvrir la conversation.' });
    }
  }

  if (loading) return <Layout><Section className="min-h-screen pt-28 sm:pt-32"><p className="text-smoke/60">Chargement de la mission...</p></Section></Layout>;
  if (!mission) return <Layout><Section className="min-h-screen pt-28 sm:pt-32"><p className="text-smoke/60">Mission introuvable.</p></Section></Layout>;

  const isStudent = user?.role === 'student';
  const isClientLike = user?.role === 'client' || user?.role === 'company';
  const isSelectedTalent = mission.selectedTalent?._id === user?._id || mission.selectedTalent === user?._id;
  const isOwner = mission.client?._id === user?._id || mission.client === user?._id;

  return <Layout><Section className="grid min-h-screen gap-8 pt-28 sm:pt-32 md:grid-cols-[1fr_360px]"><div><p className="text-gold">{mission.category} · {mission.city}</p><h1 className="mt-3 text-3xl font-semibold leading-tight sm:text-4xl">{mission.title}</h1><p className="mt-6 leading-8 text-smoke/70">{mission.description}</p><div className="mt-6 grid gap-3 text-sm text-smoke/60 sm:grid-cols-2"><p>Début: {mission.startDate ? new Date(mission.startDate).toLocaleDateString('fr-FR') : 'Non défini'}</p><p>Fin: {mission.endDate ? new Date(mission.endDate).toLocaleDateString('fr-FR') : 'Non défini'}</p><p>Statut: {mission.status}</p><p>Candidats: {mission.candidatesCount || 0}</p></div>{isOwner && <section className="mt-8 glass rounded-lg p-5"><h2 className="text-xl font-semibold">Candidatures</h2><div className="mt-4 grid gap-3">{applications.length ? applications.map((item) => <article key={item._id} className="rounded-md bg-white/[.04] p-4"><p className="font-semibold">{item.student?.fullName}</p><p className="mt-1 text-sm text-smoke/60">{Number(item.proposedPrice || 0).toLocaleString('fr-FR')} FCFA · {item.status}</p><p className="mt-2 text-sm text-smoke/70">{item.message}</p>{item.status === 'pending' && <button className="mt-4 rounded-md bg-gold px-4 py-2 text-sm font-semibold text-ink" onClick={() => acceptApplication(item._id)} type="button">Accepter ce talent</button>}</article>) : <p className="text-sm text-smoke/60">Aucune candidature pour le moment.</p>}</div></section>}</div><aside className="glass h-fit rounded-lg p-5 sm:p-6"><p className="text-sm text-smoke/55">Budget</p><h2 className="mt-1 text-2xl font-semibold sm:text-3xl">{Number(mission.budget || 0).toLocaleString('fr-FR')} FCFA</h2><p className="mt-4 text-sm text-smoke/60">Commission plateforme: {commission.fee.toLocaleString('fr-FR')} FCFA. Talent: {commission.net.toLocaleString('fr-FR')} FCFA.</p>{isStudent && mission.status === 'open' && <form className="mt-6 space-y-3" onSubmit={submitApplication}><input className="w-full rounded-md border border-white/10 bg-white/5 p-3 outline-none" name="proposedPrice" placeholder="Votre prix proposé" type="number" min="1" value={application.proposedPrice} onChange={updateApplication} /><textarea className="h-28 w-full rounded-md border border-white/10 bg-white/5 p-3 outline-none" name="message" placeholder="Message au client" value={application.message} onChange={updateApplication} required /><button className="w-full rounded-md bg-gold px-4 py-3 font-semibold text-ink disabled:cursor-not-allowed disabled:opacity-60" disabled={status.loading} type="submit">{status.loading ? 'Envoi...' : 'Envoyer ma candidature'}</button></form>}{isSelectedTalent && mission.status === 'assigned' && <button className="mt-6 w-full rounded-md bg-gold px-4 py-3 font-semibold text-ink" onClick={() => missionAction('talent-confirm', 'Accord confirmé. Attendez le paiement du client.')} type="button">Confirmer que la mission est acceptée</button>}{isOwner && ['assigned', 'pending_payment'].includes(mission.status) && <Link className="mt-6 block w-full rounded-md bg-white px-4 py-3 text-center font-semibold text-ink" to={`/payment?mission=${mission._id}&amount=${mission.budget}`}>Payer cette mission</Link>}{(isOwner || isSelectedTalent) && ['in_progress', 'pending_release'].includes(mission.status) && <button className="mt-3 w-full rounded-md bg-gold px-4 py-3 font-semibold text-ink" onClick={() => missionAction('complete', 'Confirmation de fin enregistrée.')} type="button">Confirmer que la tâche est terminée</button>}{(isOwner || isSelectedTalent || isClientLike) && <Link className="mt-3 block w-full rounded-md border border-white/10 px-4 py-3 text-center text-smoke" to="/messages">Ouvrir les messages</Link>}{status.error && <p className="mt-3 rounded-md bg-red-500/10 p-3 text-sm text-red-200">{status.error}</p>}{status.message && <p className="mt-3 rounded-md bg-emerald-500/10 p-3 text-sm text-emerald-200">{status.message}</p>}</aside></Section></Layout>;
}
