import { useState } from 'react';
import { BookOpen, CalendarDays, CheckCircle2, GraduationCap, Home, MessageCircle, ShieldCheck, Users } from 'lucide-react';
import { isSupabaseConfigured, supabase } from './lib/supabase';

type Section = 'Accueil' | 'Classes' | 'Messages' | 'Agenda' | 'Communauté';
const sections: { name: Section; icon: typeof Home }[] = [
  { name: 'Accueil', icon: Home },
  { name: 'Classes', icon: BookOpen },
  { name: 'Messages', icon: MessageCircle },
  { name: 'Agenda', icon: CalendarDays },
  { name: 'Communauté', icon: Users }
];

export default function App() {
  const [section, setSection] = useState<Section>('Accueil');
  const [email, setEmail] = useState('');
  const [notice, setNotice] = useState('');

  async function requestSignIn() {
    if (!supabase) {
      setNotice('La connexion sera activée dès que le projet Supabase gratuit sera configuré.');
      return;
    }
    if (!email.trim()) {
      setNotice('Entre ton adresse e-mail.');
      return;
    }
    const { error } = await supabase.auth.signInWithOtp({
      email: email.trim(),
      options: { emailRedirectTo: window.location.origin }
    });
    setNotice(error ? 'Impossible d’envoyer le lien pour le moment.' : 'Lien de connexion envoyé. Vérifie ta boîte mail.');
  }

  return <div className="app-shell">
    <aside className="sidebar">
      <div className="brand"><div className="brand-mark"><GraduationCap size={25}/></div><div><strong>COLLÈGE<br/>CONNECT</strong><small>TON COLLÈGE, AUTREMENT</small></div></div>
      <div className="nav-label">ESPACE COLLÈGE</div>
      <nav>{sections.map(item => <button key={item.name} className={section === item.name ? 'nav-item active' : 'nav-item'} onClick={() => setSection(item.name)}><item.icon size={19}/>{item.name}</button>)}</nav>
      <div className="sidebar-bottom"><ShieldCheck size={18}/><span>Un espace pensé pour<br/>la sécurité de chacun.</span></div>
    </aside>
    <main className="main">
      <header className="topbar"><div><span className="eyebrow">BIENVENUE SUR</span><h1>Ton collège, autrement.</h1></div><span className="status"><i/> Espace de démonstration</span></header>
      <section className="welcome">
        <div className="welcome-copy"><span className="pill">LE LIEN ENTRE NOUS</span><h2>Le collège ne s’arrête pas<br/>à la salle de classe.</h2><p>Retrouve les informations, les projets et la vie de ton établissement dans un seul espace.</p></div>
        <div className="welcome-art"><div className="art-circle"><GraduationCap size={82}/></div><div className="art-chip chip-one"><Users size={17}/> Ensemble</div><div className="art-chip chip-two"><BookOpen size={17}/> Apprendre</div></div>
      </section>
      <div className="section-heading"><div><span className="eyebrow">TON ESPACE</span><h2>{section}</h2></div><span className="demo-label">APERÇU DU PROJET</span></div>
      {section === 'Accueil' ? <div className="cards">
        <article className="feature-card blue"><div className="card-icon"><BookOpen/></div><h3>Mon espace classe</h3><p>Retrouve bientôt les ressources, devoirs et informations de ta classe.</p><span>En préparation <CheckCircle2 size={15}/></span></article>
        <article className="feature-card peach"><div className="card-icon"><MessageCircle/></div><h3>Discutons ensemble</h3><p>Des échanges organisés dans des espaces adaptés et sécurisés.</p><span>En préparation <CheckCircle2 size={15}/></span></article>
        <article className="feature-card lilac"><div className="card-icon"><CalendarDays/></div><h3>La vie du collège</h3><p>Les événements, clubs et rendez-vous à ne pas manquer.</p><span>En préparation <CheckCircle2 size={15}/></span></article>
      </div> : <div className="empty-panel"><div className="empty-icon"><BookOpen size={27}/></div><h3>{section} arrive bientôt</h3><p>Cette partie sera activée au fil du développement.</p></div>}
      <section className="pronote-access">
        <div className="pronote-symbol"><BookOpen size={24}/></div>
        <div className="pronote-copy"><span className="eyebrow">SERVICES SCOLAIRES</span><h2>Besoin de consulter PRONOTE ?</h2><p>Ouvre le portail PRONOTE de ton établissement. Tu saisis tes identifiants directement sur le site officiel : ils ne sont pas enregistrés dans COLLÈGE CONNECT.</p></div>
        <div className="school-links"><a className="pronote-button" href="https://pronote.net/" target="_blank" rel="noreferrer">Ouvrir PRONOTE <span aria-hidden="true">↗</span></a><a className="educonnect-button" href="https://educonnect.education.gouv.fr/" target="_blank" rel="noreferrer">Accéder à ÉduConnect <span aria-hidden="true">↗</span></a></div>
      </section>
      <section className="access-panel"><div><span className="eyebrow">ACCÈS AU PROJET</span><h2>La connexion arrive à la prochaine étape.</h2><p>La connexion sécurisée par lien e-mail est prête à être branchée. Aucun compte élève n’est créé sur cette version de démonstration.</p><div className="setup-state"><span className={isSupabaseConfigured ? 'state-dot ready' : 'state-dot'}/>{isSupabaseConfigured ? 'Service de connexion configuré' : 'Configuration du service de connexion nécessaire'}</div></div><div className="login-box"><label htmlFor="email">Adresse e-mail</label><input id="email" type="email" placeholder="prenom@exemple.fr" value={email} onChange={e => setEmail(e.target.value)}/><button onClick={requestSignIn}>Recevoir un lien de connexion</button>{notice && <p className="notice" role="status">{notice}</p>}</div></section>
      <footer><span>© COLLÈGE CONNECT</span><span>Un projet au service de la communauté scolaire.</span></footer>
    </main>
  </div>;
}