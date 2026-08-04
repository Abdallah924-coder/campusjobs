import { useNavigate } from 'react-router-dom';
import { Layout, Section } from '../components/Layout.jsx';

export default function Premium() {
  const navigate = useNavigate();
  const plans = [
    { id: 'free', name: 'Gratuit', price: '0 FCFA', text: 'Profil normal, candidatures limitées' },
    { id: 'bronze', name: 'Bronze', price: '2 000 FCFA/mois', text: 'Profil plus visible, plus de candidatures, badge premium' },
    { id: 'gold', name: 'Gold', price: '5 000 FCFA/mois', text: 'Priorité maximale, badge vérifié, statistiques avancées' }
  ];

  function choosePlan(planId) {
    if (planId === 'free') {
      return;
    }
    if (!localStorage.getItem('campusjobs_token')) {
      navigate('/login');
      return;
    }

    const amount = planId === 'gold' ? 5000 : 2000;
    navigate(`/payment?type=subscription&plan=${planId}&amount=${amount}`);
  }

  return (
    <Layout>
      <Section className="min-h-screen pt-28 sm:pt-32">
        <h1 className="text-3xl font-semibold sm:text-4xl">Premium talents et entreprises</h1>
        <div className="mt-8 grid gap-4 md:grid-cols-3">
          {plans.map((plan) => (
            <div key={plan.id} className="premium-border rounded-lg bg-white/[.035] p-5 shadow-luxe sm:p-6">
              <h2 className="text-xl font-semibold sm:text-2xl">{plan.name}</h2>
              <p className="mt-4 text-2xl font-semibold text-gold sm:text-3xl">{plan.price}</p>
              <p className="mt-5 text-sm leading-6 text-smoke/65">{plan.text}</p>
              <button
                className="mt-8 w-full rounded-md bg-white px-4 py-3 font-semibold text-ink disabled:cursor-not-allowed disabled:opacity-60"
                onClick={() => choosePlan(plan.id)}
                type="button"
              >
                Choisir
              </button>
            </div>
          ))}
        </div>
      </Section>
    </Layout>
  );
}
