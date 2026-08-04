import { useEffect, useState } from 'react';
import { CheckCircle2, CreditCard, RefreshCw, ShieldCheck, XCircle } from 'lucide-react';
import { Layout, Stat } from '../components/Layout.jsx';
import { api } from '../lib/api.js';

export default function AdminDashboard() {
  const [stats, setStats] = useState({ students: 0, clients: 0, completedMissions: 0, platformRevenue: 0 });
  const [payments, setPayments] = useState([]);
  const [users, setUsers] = useState([]);
  const [status, setStatus] = useState({ loading: false, message: '', error: '' });

  useEffect(() => {
    loadAdminData();
  }, []);

  async function loadAdminData() {
    try {
      const [statsResponse, paymentsResponse, usersResponse] = await Promise.all([
        api.get('/admin/stats'),
        api.get('/admin/payments'),
        api.get('/admin/users')
      ]);
      setStats(statsResponse.data);
      setPayments(paymentsResponse.data);
      setUsers(usersResponse.data);
    } catch (error) {
      setStatus({ loading: false, message: '', error: error.response?.data?.message || 'Accès admin requis.' });
    }
  }

  async function adminAction(action, id, successMessage) {
    setStatus({ loading: true, message: '', error: '' });
    try {
      await api.post(`/payments/${id}/${action}`, action === 'reject' ? { reason: 'Refusé par admin' } : {});
      await loadAdminData();
      setStatus({ loading: false, message: successMessage, error: '' });
    } catch (error) {
      setStatus({ loading: false, message: '', error: error.response?.data?.message || 'Action impossible.' });
    }
  }

  async function verifyUser(id) {
    setStatus({ loading: true, message: '', error: '' });
    try {
      await api.patch(`/admin/users/${id}/verify`);
      await loadAdminData();
      setStatus({ loading: false, message: 'Profil vérifié.', error: '' });
    } catch (error) {
      setStatus({ loading: false, message: '', error: error.response?.data?.message || 'Vérification impossible.' });
    }
  }

  return (
    <Layout>
      <div className="mx-auto min-h-screen max-w-7xl px-4 pt-28 sm:px-6 sm:pt-32">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-gold">Administration</p>
            <h1 className="mt-3 text-3xl font-semibold sm:text-4xl">Admin CampusJobs</h1>
          </div>
          <button className="inline-flex items-center gap-2 rounded-md border border-white/10 px-4 py-3 text-sm text-smoke" onClick={loadAdminData} type="button">
            <RefreshCw size={16} /> Actualiser
          </button>
        </div>

        {status.error && <p className="mt-5 rounded-md bg-red-500/10 p-3 text-sm text-red-200">{status.error}</p>}
        {status.message && <p className="mt-5 rounded-md bg-emerald-500/10 p-3 text-sm text-emerald-200">{status.message}</p>}

        <div className="mt-8 grid grid-cols-2 gap-3 md:grid-cols-4">
          <Stat value={stats.students} label="étudiants" />
          <Stat value={stats.clients} label="clients" />
          <Stat value={stats.completedMissions} label="missions terminées" />
          <Stat value={`${Number(stats.platformRevenue || 0).toLocaleString('fr-FR')} FCFA`} label="revenus plateforme" />
        </div>

        <section className="mt-8 glass rounded-lg p-5 sm:p-6">
          <div className="flex items-center gap-2">
            <CreditCard className="text-gold" size={19} />
            <h2 className="text-xl font-semibold">Paiements à vérifier</h2>
          </div>
          <div className="mt-5 grid gap-3">
            {payments.length ? payments.map((payment) => (
              <article key={payment._id} className="rounded-md bg-white/[.04] p-4">
                <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
                  <div>
                    <p className="font-semibold">{payment.externalReference}</p>
                    <p className="mt-1 text-sm text-smoke/60">
                      {payment.user?.fullName || 'Utilisateur'} · {payment.type} · {Number(payment.amount || 0).toLocaleString('fr-FR')} {payment.currency}
                    </p>
                    <p className="mt-1 text-xs text-smoke/45">
                      Statut: {payment.status} · Référence payeur: {payment.paymentProof?.txReference || 'non renseignée'}
                    </p>
                    {payment.mission && <p className="mt-1 text-xs text-gold">Mission: {payment.mission.title} · {payment.mission.status}</p>}
                    {payment.subscription && <p className="mt-1 text-xs text-gold">Premium: {payment.subscription.plan} · {payment.subscription.status}</p>}
                    {payment.paymentProof?.proofImageUrl && (
                      <a className="mt-2 inline-block text-xs text-smoke underline" href={payment.paymentProof.proofImageUrl} rel="noreferrer" target="_blank">
                        Voir la capture
                      </a>
                    )}
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {payment.status === 'pending_review' && (
                      <>
                        <button className="inline-flex items-center gap-2 rounded-md bg-gold px-3 py-2 text-sm font-semibold text-ink" disabled={status.loading} onClick={() => adminAction('verify', payment._id, 'Paiement validé.')} type="button"><CheckCircle2 size={16} /> Valider</button>
                        <button className="inline-flex items-center gap-2 rounded-md border border-red-400/30 px-3 py-2 text-sm text-red-200" disabled={status.loading} onClick={() => adminAction('reject', payment._id, 'Paiement refusé.')} type="button"><XCircle size={16} /> Refuser</button>
                      </>
                    )}
                    {payment.status === 'verified' && (
                      <button className="inline-flex items-center gap-2 rounded-md bg-white px-3 py-2 text-sm font-semibold text-ink" disabled={status.loading} onClick={() => adminAction('release', payment._id, 'Paiement libéré.')} type="button"><CheckCircle2 size={16} /> Libérer</button>
                    )}
                  </div>
                </div>
              </article>
            )) : <p className="rounded-md bg-white/[.04] p-4 text-sm text-smoke/60">Aucun paiement enregistré.</p>}
          </div>
        </section>

        <section className="mt-8 glass rounded-lg p-5 sm:p-6">
          <div className="flex items-center gap-2">
            <ShieldCheck className="text-gold" size={19} />
            <h2 className="text-xl font-semibold">Profils à contrôler</h2>
          </div>
          <div className="mt-5 grid gap-3 md:grid-cols-2">
            {users.slice(0, 12).map((user) => (
              <article key={user._id} className="flex items-center justify-between gap-4 rounded-md bg-white/[.04] p-4">
                <div>
                  <p className="font-semibold">{user.fullName}</p>
                  <p className="mt-1 text-sm text-smoke/55">{user.role} · {user.city} · {user.premiumPlan}</p>
                </div>
                <button className="rounded-md border border-white/10 px-3 py-2 text-sm text-smoke disabled:opacity-50" disabled={user.isVerified || status.loading} onClick={() => verifyUser(user._id)} type="button">
                  {user.isVerified ? 'Vérifié' : 'Vérifier'}
                </button>
              </article>
            ))}
          </div>
        </section>
      </div>
    </Layout>
  );
}
