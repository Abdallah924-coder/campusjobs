import { useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { Layout, Section } from '../components/Layout.jsx';
import { api } from '../lib/api.js';

export default function Payment() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const mtnNumber = import.meta.env.VITE_CAMPUSJOBS_MTN_NUMBER || '+242 06 000 0000';
  const accountName = import.meta.env.VITE_CAMPUSJOBS_MTN_ACCOUNT_NAME || 'CAMPUSJOBS CONGO';
  const wallet = import.meta.env.VITE_CAMPUSJOBS_USDT_BEP20_WALLET || '0x0000000000000000000000000000000000000000';
  const [form, setForm] = useState({
    provider: 'mtn_momo',
    amount: searchParams.get('amount') || '',
    mission: searchParams.get('mission') || '',
    type: searchParams.get('type') || 'mission_escrow',
    plan: searchParams.get('plan') || '',
    payerName: '',
    payerPhone: '',
    txReference: '',
    note: '',
    proofImageUrl: ''
  });
  const [status, setStatus] = useState({ loading: false, message: '', error: '' });

  function updateField(event) {
    setForm((current) => ({ ...current, [event.target.name]: event.target.value }));
  }

  function updateProofImage(event) {
    const file = event.target.files?.[0];
    if (!file) return;
    if (file.size > 1_500_000) {
      setStatus({ loading: false, message: '', error: 'Image trop lourde. Limite: 1,5 Mo.' });
      return;
    }
    const reader = new FileReader();
    reader.onload = () => setForm((current) => ({ ...current, proofImageUrl: reader.result }));
    reader.readAsDataURL(file);
  }

  async function submitPayment(event) {
    event.preventDefault();
    if (!localStorage.getItem('campusjobs_token')) {
      navigate('/login');
      return;
    }

    setStatus({ loading: true, message: '', error: '' });
    try {
      const payload = {
        provider: form.provider,
        type: form.type,
        mission: form.mission || undefined,
        amount: Number(form.amount),
        currency: form.provider === 'usdt_bep20' ? 'USDT' : 'XAF',
        paymentProof: {
          payerName: form.payerName,
          payerPhone: form.payerPhone,
          txReference: form.txReference,
          proofImageUrl: form.proofImageUrl,
          note: form.note
        }
      };
      const { data } = form.type === 'subscription'
        ? await api.post('/subscriptions', { plan: form.plan, provider: form.provider, paymentProof: payload.paymentProof })
        : await api.post('/payments', payload);
      const transaction = data.transaction || data.payment?.transaction;
      setStatus({
        loading: false,
        message: `Preuve envoyée. Référence CampusJobs: ${transaction.externalReference}`,
        error: ''
      });
      setForm({ provider: 'mtn_momo', amount: '', mission: '', type: 'mission_escrow', plan: '', payerName: '', payerPhone: '', txReference: '', note: '', proofImageUrl: '' });
    } catch (error) {
      setStatus({
        loading: false,
        message: '',
        error: error.response?.data?.message || 'Impossible de soumettre le paiement.'
      });
    }
  }

  return (
    <Layout>
      <Section className="min-h-screen pt-28 sm:pt-32">
        <p className="text-gold">Paiement manuel vérifié</p>
        <h1 className="mt-3 text-3xl font-semibold leading-tight sm:text-4xl">Le client paie CampusJobs, puis CampusJobs paie le talent</h1>
        <p className="mt-5 max-w-3xl leading-7 text-smoke/70">
          La plateforme garde le montant en attente pendant la mission. Après validation du travail, CampusJobs conserve 15% et paie 85% au talent.
        </p>

        <div className="mt-8 grid gap-4 md:grid-cols-2">
          <div className="glass rounded-lg p-5 sm:p-6">
            <h2 className="text-xl font-semibold">MTN Mobile Money</h2>
            <dl className="mt-5 space-y-4 text-sm">
              <div><dt className="text-smoke/50">Numéro</dt><dd className="mt-1 text-lg font-semibold text-gold">{mtnNumber}</dd></div>
              <div><dt className="text-smoke/50">Nom affiché</dt><dd className="mt-1 font-semibold">{accountName}</dd></div>
            </dl>
          </div>

          <div className="glass rounded-lg p-5 sm:p-6">
            <h2 className="text-xl font-semibold">USDT BEP20</h2>
            <dl className="mt-5 space-y-4 text-sm">
              <div><dt className="text-smoke/50">Réseau</dt><dd className="mt-1 font-semibold text-gold">BEP20</dd></div>
              <div><dt className="text-smoke/50">Adresse</dt><dd className="mt-1 break-all font-mono text-sm">{wallet}</dd></div>
            </dl>
          </div>
        </div>

        <div className="mt-6 grid gap-4 md:grid-cols-[1fr_380px]">
          <form className="glass rounded-lg p-5 sm:p-6" onSubmit={submitPayment}>
            <h2 className="text-xl font-semibold">Envoyer une preuve de paiement</h2>
            <div className="mt-5 grid gap-3 [&_input]:rounded-md [&_input]:border [&_input]:border-white/10 [&_input]:bg-white/5 [&_input]:px-4 [&_input]:py-3 [&_input]:outline-none [&_select]:rounded-md [&_select]:border [&_select]:border-white/10 [&_select]:bg-carbon [&_select]:px-4 [&_select]:py-3 [&_textarea]:rounded-md [&_textarea]:border [&_textarea]:border-white/10 [&_textarea]:bg-white/5 [&_textarea]:px-4 [&_textarea]:py-3 [&_textarea]:outline-none">
              <select name="provider" value={form.provider} onChange={updateField}>
                <option value="mtn_momo">MTN Mobile Money</option>
                <option value="usdt_bep20">USDT BEP20</option>
              </select>
              <input name="amount" placeholder="Montant payé" type="number" min="1" value={form.amount} onChange={updateField} required />
              {form.type === 'subscription' && <input name="plan" placeholder="Plan premium" value={form.plan} onChange={updateField} readOnly />}
              <input name="mission" placeholder="ID mission concernée, si applicable" value={form.mission} onChange={updateField} />
              <input name="payerName" placeholder="Nom du payeur" value={form.payerName} onChange={updateField} required />
              <input name="payerPhone" placeholder="Téléphone ou wallet utilisé" value={form.payerPhone} onChange={updateField} required />
              <input name="txReference" placeholder="Référence transaction" value={form.txReference} onChange={updateField} required />
              <input accept="image/*" name="proofImage" type="file" onChange={updateProofImage} />
              <textarea name="note" placeholder="Note ou lien capture de paiement" rows="4" value={form.note} onChange={updateField} />
              <button className="rounded-md bg-gold px-4 py-3 font-semibold text-ink disabled:cursor-not-allowed disabled:opacity-60" disabled={status.loading} type="submit">{status.loading ? 'Envoi...' : 'Soumettre à vérification'}</button>
            </div>
            {status.error && <p className="mt-4 rounded-md bg-red-500/10 p-3 text-sm text-red-200">{status.error}</p>}
            {status.message && <p className="mt-4 rounded-md bg-emerald-500/10 p-3 text-sm text-emerald-200">{status.message}</p>}
          </form>

          <aside className="premium-border rounded-lg bg-white/[.035] p-5 sm:p-6">
            <h2 className="text-xl font-semibold">Exemple commission</h2>
            <div className="mt-5 space-y-3 text-sm">
              <p className="flex justify-between gap-4"><span className="text-smoke/60">Mission</span><strong>100 000 FCFA</strong></p>
              <p className="flex justify-between gap-4"><span className="text-smoke/60">CampusJobs 15%</span><strong className="text-gold">15 000 FCFA</strong></p>
              <p className="flex justify-between gap-4"><span className="text-smoke/60">Talent 85%</span><strong>85 000 FCFA</strong></p>
            </div>
          </aside>
        </div>
      </Section>
    </Layout>
  );
}
