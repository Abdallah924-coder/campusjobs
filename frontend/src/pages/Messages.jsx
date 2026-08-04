import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Layout, Section } from '../components/Layout.jsx';
import { api } from '../lib/api.js';

export default function Messages() {
  const [searchParams] = useSearchParams();
  const preConversationId = searchParams.get('conversation');
  const preMissionId = searchParams.get('mission');
  const preParticipant = searchParams.get('participant');
  const [conversations, setConversations] = useState([]);
  const [selected, setSelected] = useState(null);
  const [messages, setMessages] = useState([]);
  const [loading, setLoading] = useState(true);
  const [body, setBody] = useState('');
  const [status, setStatus] = useState('');

  useEffect(() => {
    let mounted = true;
    (async () => {
      try {
        setLoading(true);
        const { data } = await api.get('/conversations');
        if (!mounted) return;
        setConversations(data);

        if (preConversationId) {
          const sel = data.find((c) => c._id === preConversationId);
          if (sel) {
            setSelected(sel);
            return;
          }
        }

        if (preMissionId) {
          const found = data.find((c) => (c.mission && (c.mission._id === preMissionId || c.mission === preMissionId)));
          if (found) {
            setSelected(found);
            return;
          }

          // try to create conversation if participant provided or discoverable
          let convCreated = null;
          try {
            if (preParticipant) {
              const res = await api.post('/conversations', { participantIds: [preParticipant], mission: preMissionId });
              convCreated = res.data;
            } else {
              const m = await api.get(`/missions/${preMissionId}`).then((r) => r.data).catch(() => null);
              const storedUser = JSON.parse(localStorage.getItem('campusjobs_user') || 'null');
              const currentUserId = storedUser?._id || storedUser?.id;
              let other = null;
              if (!m) other = null;
              else if (String(m.client?._id || m.client) === String(currentUserId)) {
                other = m.selectedTalent?._id || m.selectedTalent;
              } else {
                other = m.client?._id || m.client;
              }
              if (other && String(other) !== String(currentUserId)) {
                const res = await api.post('/conversations', { participantIds: [other], mission: preMissionId });
                convCreated = res.data;
              }
            }
          } catch (e) {
            convCreated = null;
          }

          if (convCreated) {
            setConversations((cur) => [convCreated, ...cur]);
            setSelected(convCreated);
            return;
          }
        }

        setSelected(data[0] || null);
      } catch (err) {
        setConversations([]);
        setSelected(null);
      } finally {
        if (mounted) setLoading(false);
      }
    })();
    return () => { mounted = false; };
  }, [preConversationId, preMissionId, preParticipant]);

  useEffect(() => {
    if (!selected?._id) {
      setMessages([]);
      return;
    }
    api.get(`/conversations/${selected._id}/messages`)
      .then((response) => setMessages(response.data))
      .catch(() => setMessages([]));
  }, [selected]);

  return (
    <Layout>
      <Section className="min-h-screen pt-28 sm:pt-32">
        <p className="text-gold">Conversations</p>
        <h1 className="mt-3 text-3xl font-semibold sm:text-4xl">Messages entre clients et talents</h1>
        <div className="mt-8 grid gap-4 md:grid-cols-[340px_1fr]">
          <aside className="grid gap-3">
            {loading ? <Empty text="Chargement des conversations..." /> : conversations.length ? conversations.map((conversation) => (
              <button key={conversation._id} className="glass rounded-lg p-4 text-left" onClick={() => setSelected(conversation)} type="button">
                <div className="flex items-center justify-between gap-4">
                  <strong>{conversation.participants?.map((user) => user.fullName).join(', ') || 'Conversation'}</strong>
                  <span className="text-xs text-smoke/45">{formatDate(conversation.lastMessageAt)}</span>
                </div>
                <p className="mt-1 text-xs text-gold">{conversation.mission?.title || 'Sans mission liée'}</p>
                <p className="mt-2 text-sm text-smoke/60">{conversation.lastMessage?.body || 'Aucun message'}</p>
              </button>
            )) : <Empty text="Aucune conversation pour le moment." />}
          </aside>

          <section className="glass rounded-lg p-5 sm:p-6">
            <h2 className="text-xl font-semibold">{selected?.mission?.title || 'Conversation'}</h2>
            <div className="mt-6 space-y-4">
              {messages.length ? messages.map((message) => (
                <Message key={message._id} align="left" author={message.sender?.fullName || 'Utilisateur'} text={message.body} />
              )) : <Empty text="Aucun message dans cette conversation." />}
            </div>
            <form className="mt-6 flex flex-col gap-3 sm:flex-row" onSubmit={async (event) => {
              event.preventDefault();
              if (!selected?._id || !body.trim()) return;
              try {
                const { data } = await api.post(`/conversations/${selected._id}/messages`, { body });
                setMessages((current) => [...current, data]);
                setBody('');
                setStatus('');
              } catch (error) {
                setStatus(error.response?.data?.message || 'Message non envoyé.');
              }
            }}>
              <input className="min-w-0 flex-1 rounded-md border border-white/10 bg-white/5 px-4 py-3 outline-none" placeholder="Écrire un message" value={body} onChange={(event) => setBody(event.target.value)} />
              <button className="rounded-md bg-gold px-5 py-3 font-semibold text-ink disabled:cursor-not-allowed disabled:opacity-60" disabled={!selected?._id || !body.trim()} type="submit">Envoyer</button>
            </form>
            {status && <p className="mt-3 rounded-md bg-red-500/10 p-3 text-sm text-red-200">{status}</p>}
          </section>
        </div>
      </Section>
    </Layout>
  );
}

function Message({ align, author, text }) {
  const right = align === 'right';
  return (
    <div className={`flex ${right ? 'justify-end' : 'justify-start'}`}>
      <div className={`max-w-[85%] rounded-lg px-4 py-3 ${right ? 'bg-gold text-ink' : 'bg-white/[.06] text-smoke'}`}>
        <p className="text-xs opacity-70">{author}</p>
        <p className="mt-1 text-sm">{text}</p>
      </div>
    </div>
  );
}

function Empty({ text }) {
  return <div className="rounded-md bg-white/[.04] p-4 text-sm text-smoke/60">{text}</div>;
}

function formatDate(date) {
  if (!date) return '';
  return new Intl.DateTimeFormat('fr-FR', { day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit' }).format(new Date(date));
}
