import { useEffect, useMemo, useState } from 'react';
import { BookOpen, CalendarDays, CheckCircle2, GraduationCap, Home, MessageCircle, Settings, ShieldCheck, Users, Plus, Trash2, Palette, Upload, ExternalLink } from 'lucide-react';
import { isSupabaseConfigured, supabase } from './lib/supabase';

type Section = 'Accueil' | 'Classes' | 'Messages' | 'Agenda' | 'Communauté' | 'Administration';
type Student = { id: string; firstName: string; lastName: string };
type SchoolClass = { id: string; name: string; level: string; students: Student[] };
type EventItem = { id: string; title: string; date: string };
type SettingsData = { schoolName: string; accent: string; logo: string };
const initialClasses: SchoolClass[] = [
  { id: '6a', name: '6e A', level: 'Sixième', students: [{ id: 's1', firstName: 'Lina', lastName: 'Martin' }, { id: 's2', firstName: 'Noah', lastName: 'Bernard' }] },
  { id: '5b', name: '5e B', level: 'Cinquième', students: [{ id: 's3', firstName: 'Inès', lastName: 'Petit' }] },
  { id: '4c', name: '4e C', level: 'Quatrième', students: [] }
];
const sections: { name: Section; icon: typeof Home }[] = [
  { name: 'Accueil', icon: Home }, { name: 'Classes', icon: BookOpen }, { name: 'Messages', icon: MessageCircle },
  { name: 'Agenda', icon: CalendarDays }, { name: 'Communauté', icon: Users }, { name: 'Administration', icon: Settings }
];
const read = <T,>(key: string, fallback: T): T => {
  try { const value = localStorage.getItem('cc-' + key); return value ? JSON.parse(value) as T : fallback; } catch { return fallback; }
};

export default function App() {
  const [section, setSection] = useState<Section>('Accueil');
  const [email, setEmail] = useState('');
  const [notice, setNotice] = useState('');
  const [classes, setClasses] = useState<SchoolClass[]>(() => read('classes', initialClasses));
  const [events, setEvents] = useState<EventItem[]>(() => read('events', []));
  const [settings, setSettings] = useState<SettingsData>(() => read('settings', { schoolName: 'COLLÈGE CONNECT', accent: '#25447f', logo: '' }));
  const [className, setClassName] = useState('');
  const [studentClass, setStudentClass] = useState(initialClasses[0].id);
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [eventTitle, setEventTitle] = useState('');
  const [eventDate, setEventDate] = useState('');
  const [saved, setSaved] = useState('');
  const totalStudents = useMemo(() => classes.reduce((sum, item) => sum + item.students.length, 0), [classes]);

  useEffect(() => { localStorage.setItem('cc-classes', JSON.stringify(classes)); }, [classes]);
  useEffect(() => { localStorage.setItem('cc-events', JSON.stringify(events)); }, [events]);
  useEffect(() => { localStorage.setItem('cc-settings', JSON.stringify(settings)); }, [settings]);

  async function requestSignIn() {
    if (!supabase) { setNotice('La connexion réelle sera activée après configuration du service sécurisé.'); return; }
    if (!email.trim()) { setNotice('Entre ton adresse e-mail.'); return; }
    const { error } = await supabase.auth.signInWithOtp({ email: email.trim(), options: { emailRedirectTo: window.location.origin } });
    setNotice(error ? 'Impossible d’envoyer le lien pour le moment.' : 'Lien de connexion envoyé. Vérifie ta boîte mail.');
  }
  function addClass(e: React.FormEvent) {
    e.preventDefault(); if (!className.trim()) return;
    setClasses(current => [...current, { id: crypto.randomUUID(), name: className.trim(), level: 'À préciser', students: [] }]);
    setClassName(''); setSaved('Classe ajoutée sur cet appareil.');
  }
  function addStudent(e: React.FormEvent) {
    e.preventDefault(); if (!firstName.trim() || !lastName.trim()) return;
    setClasses(current => current.map(c => c.id === studentClass ? { ...c, students: [...c.students, { id: crypto.randomUUID(), firstName: firstName.trim(), lastName: lastName.trim() }] } : c));
    setFirstName(''); setLastName(''); setSaved('Élève ajouté aux données de démonstration locales.');
  }
  function addEvent(e: React.FormEvent) {
    e.preventDefault(); if (!eventTitle.trim() || !eventDate) return;
    setEvents(current => [...current, { id: crypto.randomUUID(), title: eventTitle.trim(), date: eventDate }].sort((a,b) => a.date.localeCompare(b.date)));
    setEventTitle(''); setEventDate(''); setSaved('Événement ajouté.');
  }
  function uploadLogo(file?: File) {
    if (!file) return;
    if (!file.type.startsWith('image/')) { setSaved('Choisis un fichier image.'); return; }
    if (file.size > 1024 * 1024) { setSaved('Image trop volumineuse : 1 Mo maximum.'); return; }
    const reader = new FileReader(); reader.onload = () => setSettings(s => ({ ...s, logo: String(reader.result || '') })); reader.readAsDataURL(file);
  }

  return <div className="app-shell" style={{ '--brand': settings.accent } as React.CSSProperties}>
    <aside className="sidebar">
      <div className="brand">{settings.logo ? <img src={settings.logo} alt="Logo du collège" className="brand-logo"/> : <div className="brand-mark"><GraduationCap size={25}/></div>}<div><strong>{settings.schoolName || 'COLLÈGE CONNECT'}</strong><small>TON COLLÈGE, AUTREMENT</small></div></div>
      <div className="nav-label">ESPACE COLLÈGE</div>
      <nav>{sections.map(item => <button key={item.name} className={section === item.name ? 'nav-item active' : 'nav-item'} onClick={() => { setSection(item.name); setSaved(''); }}><item.icon size={19}/>{item.name}</button>)}</nav>
      <div className="sidebar-bottom"><ShieldCheck size={18}/><span>Un espace pensé pour<br/>la sécurité de chacun.</span></div>
    </aside>
    <main className="main">
      <header className="topbar"><div><span className="eyebrow">BIENVENUE SUR</span><h1>Ton collège, autrement.</h1></div><span className="status"><i/> Prototype local</span></header>
      {section === 'Accueil' && <>
        <section className="welcome"><div className="welcome-copy"><span className="pill">LE LIEN ENTRE NOUS</span><h2>Le collège ne s’arrête pas<br/>à la salle de classe.</h2><p>Retrouve les informations, les projets et la vie de ton établissement dans un seul espace.</p></div><div className="welcome-art"><div className="art-circle"><GraduationCap size={82}/></div><div className="art-chip chip-one"><Users size={17}/> {totalStudents} élève(s)</div><div className="art-chip chip-two"><BookOpen size={17}/> {classes.length} classe(s)</div></div></section>
        <div className="section-heading"><div><span className="eyebrow">TON ESPACE</span><h2>Vue d’ensemble</h2></div><span className="demo-label">DONNÉES DE DÉMONSTRATION</span></div>
        <div className="cards">
          <article className="feature-card blue"><div className="card-icon"><BookOpen/></div><h3>Mon espace classe</h3><p>{classes.length} classes sont enregistrées dans ce prototype.</p><button className="text-action" onClick={() => setSection('Classes')}>Gérer les classes →</button></article>
          <article className="feature-card peach"><div className="card-icon"><MessageCircle/></div><h3>Discutons ensemble</h3><p>La messagerie sécurisée sera connectée à un service serveur lors de la prochaine étape.</p><span>À développer <CheckCircle2 size={15}/></span></article>
          <article className="feature-card lilac"><div className="card-icon"><CalendarDays/></div><h3>La vie du collège</h3><p>{events.length} événement(s) dans l’agenda de démonstration.</p><button className="text-action" onClick={() => setSection('Agenda')}>Voir l’agenda →</button></article>
        </div>
      </>}
      {section === 'Classes' && <><div className="section-heading"><div><span className="eyebrow">ORGANISATION SCOLAIRE</span><h2>Classes et élèves</h2></div><span className="demo-label">STOCKAGE SUR CET APPAREIL</span></div><div className="admin-grid"><section className="tool-panel"><h3><Plus size={18}/> Ajouter une classe</h3><form onSubmit={addClass} className="inline-form"><input value={className} onChange={e=>setClassName(e.target.value)} placeholder="Ex. 3e A" aria-label="Nom de la classe"/><button type="submit">Ajouter</button></form></section><section className="tool-panel"><h3><Users size={18}/> Ajouter un élève (fictif)</h3><form onSubmit={addStudent} className="stack-form"><select value={studentClass} onChange={e=>setStudentClass(e.target.value)} aria-label="Classe">{classes.map(c=><option key={c.id} value={c.id}>{c.name}</option>)}</select><div className="inline-form"><input value={firstName} onChange={e=>setFirstName(e.target.value)} placeholder="Prénom" aria-label="Prénom"/><input value={lastName} onChange={e=>setLastName(e.target.value)} placeholder="Nom" aria-label="Nom"/></div><button type="submit">Ajouter l’élève</button></form></section></div><div className="class-list">{classes.map(c=><article className="tool-panel class-card" key={c.id}><div className="class-head"><div><span className="eyebrow">{c.level}</span><h3>{c.name}</h3></div><span className="count-pill">{c.students.length} élève(s)</span><button className="icon-button" title="Supprimer cette classe" onClick={()=>setClasses(all=>all.filter(x=>x.id!==c.id))}><Trash2 size={16}/></button></div>{c.students.length ? <ul>{c.students.map(s=><li key={s.id}>{s.firstName} {s.lastName}<button className="remove-student" onClick={()=>setClasses(all=>all.map(x=>x.id===c.id?{...x,students:x.students.filter(y=>y.id!==s.id)}:x))} aria-label={'Supprimer '+s.firstName+' '+s.lastName}><Trash2 size={14}/></button></li>)}</ul> : <p className="muted">Aucun élève renseigné.</p>}</article>)}</div></>}
      {section === 'Agenda' && <><div className="section-heading"><div><span className="eyebrow">DATES À RETENIR</span><h2>Agenda du collège</h2></div></div><section className="tool-panel"><h3><Plus size={18}/> Ajouter un événement</h3><form onSubmit={addEvent} className="inline-form"><input value={eventTitle} onChange={e=>setEventTitle(e.target.value)} placeholder="Nom de l’événement" aria-label="Nom de l’événement"/><input type="date" value={eventDate} onChange={e=>setEventDate(e.target.value)} aria-label="Date"/><button type="submit">Ajouter</button></form></section><div className="event-list">{events.length ? events.map(ev=><article className="event-row" key={ev.id}><CalendarDays/><div><strong>{ev.title}</strong><small>{new Date(ev.date+'T12:00:00').toLocaleDateString('fr-FR',{dateStyle:'long'})}</small></div><button className="icon-button" onClick={()=>setEvents(all=>all.filter(x=>x.id!==ev.id))} aria-label="Supprimer l’événement"><Trash2 size={16}/></button></article>) : <div className="empty-panel"><CalendarDays/><h3>Aucun événement pour le moment</h3><p>Ajoute un événement pour commencer à remplir l’agenda de démonstration.</p></div>}</div></>}
      {section === 'Administration' && <><div className="section-heading"><div><span className="eyebrow">PERSONNALISATION</span><h2>Administration du prototype</h2></div><span className="demo-label">MODE LOCAL NON SÉCURISÉ</span></div><div className="admin-grid"><section className="tool-panel"><h3><Palette size={18}/> Identité du collège</h3><label>Nom affiché<input value={settings.schoolName} onChange={e=>setSettings(s=>({...s,schoolName:e.target.value}))}/></label><label>Couleur principale<input type="color" value={settings.accent} onChange={e=>setSettings(s=>({...s,accent:e.target.value}))}/></label><label className="upload-label"><Upload size={16}/> Importer un logo (image, 1 Mo max)<input type="file" accept="image/*" onChange={e=>uploadLogo(e.target.files?.[0])}/></label>{settings.logo && <button className="secondary-button" onClick={()=>setSettings(s=>({...s,logo:''}))}>Retirer le logo</button>}</section><section className="tool-panel"><h3><ShieldCheck size={18}/> Accès et sécurité</h3><p>Cette administration est une maquette locale : elle n’est protégée par aucun compte et les modifications restent dans le navigateur utilisé.</p><p><strong>Avant d’accueillir des élèves :</strong> il faudra connecter une authentification serveur, définir les rôles et faire valider le traitement des données par l’établissement.</p><div className="setup-state"><span className={isSupabaseConfigured?'state-dot ready':'state-dot'}/>{isSupabaseConfigured?'Service de connexion configuré':'Authentification serveur non configurée'}</div></section></div></>}
      {section === 'Messages' && <div className="empty-panel"><MessageCircle size={28}/><h3>Messagerie à construire</h3><p>Les échanges privés ne seront activés qu’avec authentification, modération et règles de sécurité adaptées aux mineurs.</p></div>}
      {section === 'Communauté' && <div className="empty-panel"><Users size={28}/><h3>Communauté du collège</h3><p>L’espace de publication et de partage sera ajouté après mise en place des comptes et des droits d’accès.</p></div>}
      {saved && <p className="notice-banner" role="status">{saved}</p>}
      <section className="pronote-access"><div className="pronote-symbol"><BookOpen size={24}/></div><div className="pronote-copy"><span className="eyebrow">SERVICES SCOLAIRES</span><h2>Les portails officiels</h2><p>Les identifiants sont saisis uniquement sur les sites officiels, jamais dans COLLÈGE CONNECT.</p></div><div className="school-links"><a className="pronote-button" href="https://pronote.net/" target="_blank" rel="noreferrer">Ouvrir PRONOTE <ExternalLink size={13}/></a><a className="educonnect-button" href="https://educonnect.education.gouv.fr/" target="_blank" rel="noreferrer">ÉduConnect <ExternalLink size={13}/></a></div></section>
      <section className="access-panel"><div><span className="eyebrow">CONNEXION SÉCURISÉE</span><h2>Préparation de l’authentification</h2><p>Aucun compte élève n’est créé sur cette version. Le lien e-mail ne fonctionnera qu’après configuration du service d’authentification.</p><div className="setup-state"><span className={isSupabaseConfigured?'state-dot ready':'state-dot'}/>{isSupabaseConfigured?'Service configuré':'Configuration serveur nécessaire'}</div></div><div className="login-box"><label htmlFor="email">Adresse e-mail</label><input id="email" type="email" placeholder="prenom@exemple.fr" value={email} onChange={e=>setEmail(e.target.value)}/><button onClick={requestSignIn}>Recevoir un lien de connexion</button>{notice && <p className="notice" role="status">{notice}</p>}</div></section>
      <footer><span>© {settings.schoolName || 'COLLÈGE CONNECT'}</span><span>Prototype — données fictives, enregistrées localement.</span></footer>
    </main>
  </div>;
}
