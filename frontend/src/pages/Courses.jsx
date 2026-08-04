import { useEffect, useState } from 'react';
import { Layout, Section } from '../components/Layout.jsx';
import { api } from '../lib/api.js';

export default function Courses() {
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    api.get('/courses')
      .then((response) => {
        setCourses(response.data);
        setError('');
      })
      .catch((requestError) => {
        setCourses([]);
        setError(requestError.response?.data?.message || 'Impossible de charger les cours.');
      })
      .finally(() => setLoading(false));
  }, []);

  return <Layout><Section className="min-h-screen pt-28 sm:pt-32"><p className="text-gold">Cours Campus</p><h1 className="mt-3 text-3xl font-semibold leading-tight sm:text-4xl">Cours particuliers par talents vérifiés</h1><div className="mt-6 grid gap-4 text-sm text-smoke/70 md:grid-cols-3"><p className="glass rounded-lg p-4">Les étudiants créent une annonce de cours avec matière, prix horaire et disponibilités.</p><p className="glass rounded-lg p-4">Les clients consultent les annonces et ouvrent une conversation avec l'enseignant.</p><p className="glass rounded-lg p-4">Le paiement peut être vérifié manuellement par l'admin, comme pour les missions.</p></div><div className="mt-8 grid gap-4 md:grid-cols-3">{loading ? <Empty text="Chargement des cours..." /> : courses.length ? courses.map((course) => <div key={course._id} className="glass rounded-lg p-5 sm:p-6"><h2 className="text-lg font-semibold sm:text-xl">{course.title}</h2><p className="mt-3 text-sm text-smoke/60">{course.teacher?.fullName || 'Enseignant'} · {course.city}</p><p className="mt-6 text-xl font-semibold text-gold sm:text-2xl">{Number(course.hourlyPrice || 0).toLocaleString('fr-FR')} FCFA/h</p></div>) : <Empty text={error || 'Aucun cours publié pour le moment.'} />}</div></Section></Layout>;
}

function Empty({ text }) {
  return <div className="glass rounded-lg p-6 text-sm text-smoke/65 md:col-span-3">{text}</div>;
}
