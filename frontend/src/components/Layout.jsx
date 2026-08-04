import { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { BriefcaseBusiness, LogOut, Menu, ShieldCheck, X } from 'lucide-react';
import { dashboardPath, getStoredUser } from '../lib/auth.js';

export function Layout({ children }) {
  const navigate = useNavigate();
  const [menuOpen, setMenuOpen] = useState(false);
  const user = getStoredUser();
  const role = user?.role;
  const isLoggedIn = Boolean(user && localStorage.getItem('campusjobs_token'));
  const links = [
    ['Accueil', '/'],
    ['Missions', '/missions'],
    ['Cours Campus', '/courses'],
    ...(role === 'student' || role === 'company' ? [['Premium', '/premium']] : []),
    ...(isLoggedIn ? [['Dashboard', dashboardPath(role)], ['Messages', '/messages']] : []),
    ...(role === 'client' || role === 'company' ? [['Publier', '/missions/new']] : []),
    ...(role === 'admin' ? [['Admin', '/admin/dashboard']] : [])
  ];

  function logout() {
    localStorage.removeItem('campusjobs_token');
    localStorage.removeItem('campusjobs_user');
    setMenuOpen(false);
    navigate('/');
  }

  return (
    <main className="min-h-screen overflow-hidden bg-ink text-[#f5f1e8]">
      <header className="fixed inset-x-0 top-0 z-50 border-b border-white/10 bg-ink/70 backdrop-blur-xl">
        <nav className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3 md:px-6">
          <Link to="/" className="flex min-w-0 items-center gap-2 font-semibold tracking-wide sm:gap-3">
            <span className="grid h-9 w-9 place-items-center rounded-md bg-gold text-ink"><BriefcaseBusiness size={19} /></span>
            <span className="truncate text-sm sm:text-base">CAMPUSJOBS CONGO</span>
          </Link>
          <div className="hidden items-center gap-6 text-sm text-smoke/80 md:flex">
            {links.map(([label, to]) => <NavLink key={to} to={to}>{label}</NavLink>)}
          </div>
          <div className="flex items-center gap-2">
            {isLoggedIn ? (
              <button className="hidden items-center gap-2 rounded-md px-4 py-2 text-sm text-smoke/80 md:inline-flex" onClick={logout} type="button">
                <LogOut size={16} /> Déconnexion
              </button>
            ) : (
              <>
                <Link to="/login" className="hidden rounded-md px-4 py-2 text-sm text-smoke/80 md:block">Connexion</Link>
                <Link to="/register" className="hidden rounded-md bg-white px-4 py-2 text-sm font-semibold text-ink smooth sm:block">Créer un compte</Link>
              </>
            )}
            <button
              aria-label={menuOpen ? 'Fermer le menu' : 'Ouvrir le menu'}
              className="grid h-10 w-10 place-items-center rounded-md border border-white/10 bg-white/5 md:hidden"
              onClick={() => setMenuOpen((open) => !open)}
              type="button"
            >
              {menuOpen ? <X size={18} /> : <Menu size={18} />}
            </button>
          </div>
        </nav>
        {menuOpen && (
          <div className="border-t border-white/10 bg-ink/95 px-4 py-4 md:hidden">
            <div className="mx-auto grid max-w-7xl gap-2 text-sm">
              {links.map(([label, to]) => (
                <NavLink key={to} to={to} className="rounded-md bg-white/[.04] px-4 py-3" onClick={() => setMenuOpen(false)}>
                  {label}
                </NavLink>
              ))}
              {isLoggedIn ? (
                <button className="rounded-md bg-white/[.04] px-4 py-3 text-left" onClick={logout} type="button">Déconnexion</button>
              ) : (
                <>
                  <Link to="/login" className="rounded-md bg-white/[.04] px-4 py-3" onClick={() => setMenuOpen(false)}>Connexion</Link>
                  <Link to="/register" className="rounded-md bg-gold px-4 py-3 font-semibold text-ink" onClick={() => setMenuOpen(false)}>Créer un compte</Link>
                </>
              )}
            </div>
          </div>
        )}
      </header>
      {children}
      <footer className="border-t border-white/10 px-4 py-10">
        <div className="mx-auto grid max-w-7xl gap-6 text-sm text-smoke/65 md:grid-cols-3">
          <p>CampusJobs Congo construit l'infrastructure de revenus des jeunes talents africains.</p>
          <p>Brazzaville et Pointe-Noire pour la phase 1.</p>
          <p className="flex items-center gap-2"><ShieldCheck size={16} /> Paiements sécurisés, profils vérifiés, commission transparente.</p>
        </div>
      </footer>
    </main>
  );
}


export function Section({ children, className = '' }) {
  return <section className={`mx-auto w-full max-w-7xl px-4 sm:px-6 ${className}`}>{children}</section>;
}

export function Stat({ value, label }) {
  return <div className="glass rounded-lg p-4"><div className="text-xl font-semibold text-white sm:text-2xl">{value}</div><div className="text-xs text-smoke/60 sm:text-sm">{label}</div></div>;
}

export function Pill({ children }) {
  return <span className="rounded-full border border-white/10 bg-white/5 px-3 py-1 text-xs text-smoke/80">{children}</span>;
}

export function EmptyPage({ title, subtitle }) {
  return <Layout><div className="mx-auto flex min-h-screen max-w-4xl flex-col justify-center px-4 pt-20"><h1 className="text-4xl font-semibold">{title}</h1><p className="mt-4 text-smoke/70">{subtitle}</p></div></Layout>;
}
