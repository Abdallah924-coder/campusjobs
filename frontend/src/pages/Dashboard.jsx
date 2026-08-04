import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { BriefcaseBusiness, CreditCard, MessageSquare, Send, Bell } from 'lucide-react';
import { Layout, Stat } from '../components/Layout.jsx';
import { api } from '../lib/api.js';

export default function Dashboard({ type }) {
  const [dashboard, setDashboard] = useState(emptyDashboard());
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    setLoading(true);
    api.get('/dashboard/me')
      .then((response) => setDashboard(response.data))
      .catch(() => {
        setDashboard(emptyDashboard());
        setError('Connectez-vous et démarrez le backend pour afficher les données du compte.');
      })
      .finally(() => setLoading(false));
  }, []);

  const title = type === 'student' ? 'Dashboard étudiant' : type === 'company' ? 'Dashboard entreprise' : 'Dashboard client';

  return (
    <Layout>
      <div className="mx-auto min-h-screen max-w-7xl px-4 pt-28 sm:px-6 sm:pt-32">
        <p className="text-gold">Résumé de compte</p>
        <h1 className="mt-3 text-3xl font-semibold sm:text-4xl">{title}</h1>
        <p className="mt-4 max-w-3xl text-sm leading-6 text-smoke/65">
          Toutes les actions importantes du compte sont regroupées ici: missions, candidatures, paiements, conversations et notifications.
        </p>
        {type !== 'student' && (
          <Link to="/missions/new" className="mt-6 inline-flex rounded-md bg-gold px-5 py-3 text-sm font-semibold text-ink">
            Publier une mission
          </Link>
        )}

        <div className="mt-8 grid grid-cols-2 gap-3 md:grid-cols-4">
          {dashboard.stats.map((stat) => <Stat key={stat.label} value={stat.value} label={stat.label} />)}
        </div>

        <div className="mt-8 grid gap-4 lg:grid-cols-[1fr_380px]">
          <section className="glass rounded-lg p-5 sm:p-6">
            <h2 className="text-xl font-semibold">Historique des actions</h2>
            <div className="mt-5 space-y-3">
              {loading ? <Empty text="Chargement de l'historique..." /> : dashboard.timeline.length ? dashboard.timeline.map((item, index) => <TimelineItem key={`${item.title}-${index}`} item={item} />) : <Empty text={error || 'Aucune action enregistrée pour le moment.'} />}
            </div>
          </section>

          <aside className="space-y-4">
            <Panel title="Paiements" items={dashboard.transactions} empty="Aucun paiement récent" render={(tx) => (
              <Row title={`${tx.amount || '0'} ${tx.currency || 'FCFA'}`} body={statusLabel(tx.status)} icon={<CreditCard size={17} />} />
            )} />
            <Panel title="Conversations" items={dashboard.conversations} empty="Aucune conversation" render={(conversation) => (
              <Row title={conversation.mission?.title || 'Conversation'} body={conversation.lastMessage?.body || 'Dernier message'} icon={<MessageSquare size={17} />} />
            )} />
          </aside>
        </div>
      </div>
    </Layout>
  );
}

function TimelineItem({ item }) {
  const icons = {
    application: <Send size={17} />,
    mission: <BriefcaseBusiness size={17} />,
    payment: <CreditCard size={17} />,
    message: <MessageSquare size={17} />,
    system: <Bell size={17} />
  };

  return (
    <div className="flex gap-3 rounded-md bg-white/[.04] p-4">
      <span className="mt-1 grid h-8 w-8 shrink-0 place-items-center rounded-md bg-gold/15 text-gold">{icons[item.type] || icons.system}</span>
      <div className="min-w-0">
        <div className="flex flex-col gap-1 sm:flex-row sm:items-center sm:justify-between">
          <h3 className="font-semibold">{item.title}</h3>
          <time className="text-xs text-smoke/45">{formatDate(item.createdAt)}</time>
        </div>
        <p className="mt-1 text-sm text-smoke/60">{item.body}</p>
      </div>
    </div>
  );
}

function Panel({ title, items, empty, render }) {
  return (
    <section className="glass rounded-lg p-5">
      <h2 className="text-lg font-semibold">{title}</h2>
      <div className="mt-4 space-y-3">
        {items?.length ? items.slice(0, 4).map((item, index) => <div key={item._id || index}>{render(item)}</div>) : <p className="text-sm text-smoke/55">{empty}</p>}
      </div>
    </section>
  );
}

function Row({ icon, title, body }) {
  return <div className="flex gap-3 rounded-md bg-white/[.04] p-3"><span className="text-gold">{icon}</span><div><p className="text-sm font-semibold">{title}</p><p className="mt-1 text-xs text-smoke/55">{body}</p></div></div>;
}

function statusLabel(status) {
  const labels = {
    pending_review: 'En attente de vérification admin',
    verified: 'Paiement confirmé',
    released: 'Paiement libéré',
    rejected: 'Paiement refusé'
  };
  return labels[status] || status || 'Statut inconnu';
}

function formatDate(date) {
  if (!date) return 'Récent';
  return new Intl.DateTimeFormat('fr-FR', { day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit' }).format(new Date(date));
}

function emptyDashboard() {
  return {
    stats: [
      { label: 'Actions', value: 0 },
      { label: 'Missions', value: 0 },
      { label: 'Paiements', value: 0 },
      { label: 'Messages', value: 0 }
    ],
    timeline: [],
    transactions: [],
    conversations: []
  };
}

function Empty({ text }) {
  return <div className="rounded-md bg-white/[.04] p-4 text-sm text-smoke/60">{text}</div>;
}
