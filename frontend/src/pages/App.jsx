import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { ArrowRight, Building2, CheckCircle2, GraduationCap, Sparkles } from 'lucide-react';
import { Link } from 'react-router-dom';
import { Layout, Pill, Section, Stat } from '../components/Layout.jsx';
import { api } from '../lib/api.js';

export default function App() {
  const [missions, setMissions] = useState([]);
  const [missionsError, setMissionsError] = useState('');

  useEffect(() => {
    api.get('/missions')
      .then((response) => {
        setMissions(response.data);
        setMissionsError('');
      })
      .catch((error) => {
        setMissions([]);
        setMissionsError(error.response?.data?.message || '');
      });
  }, []);

  return (
    <Layout>
      <Section className="grid min-h-screen items-center gap-8 pb-12 pt-28 sm:gap-12 md:grid-cols-[1.1fr_.9fr] md:pt-32">
        <motion.div initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: .8 }}>
          <Pill><Sparkles size={13} className="mr-1 inline" /> Phase 1: Brazzaville et Pointe-Noire</Pill>
          <h1 className="mt-6 max-w-4xl text-4xl font-semibold leading-[1.04] tracking-normal sm:text-5xl md:text-7xl">
            CAMPUSJOBS CONGO
          </h1>
          <p className="mt-5 max-w-2xl text-base leading-7 text-smoke/75 sm:mt-6 sm:text-lg sm:leading-8">
            La plateforme premium où les étudiants transforment leurs compétences en revenus et où les clients trouvent rapidement des talents fiables.
          </p>
          <div className="mt-8 flex flex-col gap-3 sm:flex-row">
            <Link to="/register" className="inline-flex items-center justify-center gap-2 rounded-md bg-gold px-6 py-3 font-semibold text-ink shadow-glow smooth">Commencer <ArrowRight size={18} /></Link>
            <Link to="/missions" className="inline-flex items-center justify-center rounded-md border border-white/15 px-6 py-3 text-smoke/90 smooth">Voir les missions</Link>
          </div>
          <div className="mt-8 grid grid-cols-2 gap-3 sm:mt-10 sm:grid-cols-3">
            <Stat value="15%" label="commission claire" />
            <Stat value="2 villes" label="lancement ciblé" />
            <div className="col-span-2 sm:col-span-1"><Stat value="3 rôles" label="talents, clients, entreprises" /></div>
          </div>
        </motion.div>
        <motion.div initial={{ opacity: 0, scale: .96 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: .8, delay: .1 }} className="glass rounded-lg p-4 shadow-luxe">
          <div className="rounded-md border border-white/10 bg-carbon/80 p-5">
            <p className="text-sm text-smoke/55">Circuit sécurisé</p>
            <h2 className="mt-2 text-2xl font-semibold sm:text-3xl">Client → CampusJobs → Talent</h2>
            <div className="mt-8 space-y-3 text-sm text-smoke/70">
              <p className="rounded-md bg-white/[.04] p-3">Le client paie la plateforme par MTN ou USDT BEP20.</p>
              <p className="rounded-md bg-white/[.04] p-3">L'admin vérifie le paiement et la mission démarre.</p>
              <p className="rounded-md bg-white/[.04] p-3">Après validation, CampusJobs garde 15% et libère 85% au talent.</p>
            </div>
          </div>
        </motion.div>
      </Section>

      <Section className="py-14 sm:py-20">
        <div className="grid gap-4 md:grid-cols-3">
          {[
            ['1', 'Publier ou trouver', 'Clients et entreprises créent des missions. Les étudiants filtrent par ville, catégorie et budget.'],
            ['2', 'Comparer et accepter', 'Profils, notes, badges, portfolio et messages rendent le choix simple.'],
            ['3', 'Payer et libérer', 'Paiement sécurisé, commission automatique et libération après validation.']
          ].map(([n, title, text]) => (
            <div key={title} className="glass smooth rounded-lg p-6">
              <span className="text-gold">{n}</span><h3 className="mt-4 text-xl font-semibold">{title}</h3><p className="mt-3 text-sm leading-6 text-smoke/65">{text}</p>
            </div>
          ))}
        </div>
      </Section>

      <Section className="grid gap-5 py-14 sm:py-16 md:grid-cols-2">
        <Panel icon={<GraduationCap />} title="Pour étudiants" items={['Micro-missions rémunérées', 'Cours particuliers Campus', 'Badges confiance et premium', 'Suivi revenus et candidatures']} />
        <Panel icon={<Building2 />} title="Pour entreprises" items={['Talents vérifiés', 'Comparaison rapide des candidats', 'Paiements sécurisés', 'Gestion mission de bout en bout']} />
      </Section>

      <Section className="py-14 sm:py-20">
        <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div><Pill>Missions disponibles</Pill><h2 className="mt-4 text-2xl font-semibold sm:text-3xl">Opportunités actives</h2></div>
          <Link to="/missions" className="text-sm text-gold">Tout voir</Link>
        </div>
        <div className="grid gap-4 md:grid-cols-3">
          {missions.length ? missions.slice(0, 3).map((mission) => <MissionCard key={mission._id} mission={mission} />) : (
            <div className="glass rounded-lg p-6 text-sm text-smoke/65 md:col-span-3">{missionsError || 'Aucune mission publiée pour le moment.'}</div>
          )}
        </div>
      </Section>
    </Layout>
  );
}

function Panel({ icon, title, items }) {
  return <div className="premium-border rounded-lg bg-white/[.035] p-5 shadow-luxe sm:p-7"><div className="text-gold">{icon}</div><h2 className="mt-4 text-xl font-semibold sm:text-2xl">{title}</h2><div className="mt-5 space-y-3">{items.map((item) => <p key={item} className="flex gap-3 text-sm text-smoke/70"><CheckCircle2 className="shrink-0 text-gold" size={18} />{item}</p>)}</div></div>;
}

function MissionCard({ mission }) {
  return <Link to={`/mission/${mission._id}`} className="glass smooth block rounded-lg p-5"><div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between"><div><p className="text-xs text-gold">{mission.category}</p><h3 className="mt-2 text-lg font-semibold">{mission.title}</h3></div><span className="text-sm font-semibold sm:text-right">{Number(mission.budget || 0).toLocaleString('fr-FR')} FCFA</span></div><div className="mt-6 flex justify-between gap-4 text-sm text-smoke/55"><span>{mission.city}</span><span>{mission.candidatesCount || 0} candidats</span></div></Link>;
}
