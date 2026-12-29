import { useState } from 'react';
import ExamsPanel from './ExamsPanel.jsx';
import TimetablePanel from './TimetablePanel.jsx';
import ResultsSystem from './ResultsSystem.jsx';
import AcademicReports from './AcademicReports.jsx';
import { AcademicHome, AcademicTeachers, AcademicAnnouncements } from './AcademicHome.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import { useNavigate } from 'react-router-dom';
import { LayoutDashboard, CalendarDays, ClipboardCheck, FileText, BarChart3, Users, Megaphone, LogOut, GraduationCap, ChevronRight, ChevronDown, BookOpen, Award } from 'lucide-react';

const menu = [
  { key: 'home', label: 'Nyumbani', Icon: LayoutDashboard },
  { key: 'taaluma', label: 'Taaluma', Icon: BookOpen, children: [
    ['timetable', 'Ratiba Kuu', CalendarDays],
    ['reports', 'Ripoti za Walimu', ClipboardCheck],
    ['teachers', 'Walimu & Masomo', Users],
  ]},
  { key: 'mitihani', label: 'Mitihani & Matokeo', Icon: Award, children: [
    ['exams', 'Mitihani', FileText],
    ['results', 'Matokeo Form I-VI', BarChart3],
  ]},
  { key: 'announcements', label: 'Matangazo', Icon: Megaphone },
];
const labels = { home: 'Nyumbani', timetable: 'Ratiba Kuu', reports: 'Ripoti za Walimu', teachers: 'Walimu & Masomo', exams: 'Mitihani', results: 'Matokeo Form I-VI', announcements: 'Matangazo' };

export default function AcademicDashboard() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [tab, setTab] = useState('home');
  const [open, setOpen] = useState({ taaluma: true, mitihani: true });
  const go = (k) => {
    setTab(k);
    const parent = menu.find(m => m.children?.some(c => c[0] === k));
    if (parent) setOpen(o => ({ ...o, [parent.key]: true }));
  };
  return (
    <div className="admin-shell">
      <aside className="admin-side">
        <div className="admin-logo"><span className="logo-badge"><GraduationCap size={26} /></span>
          <div><b>Academic Office</b><small>Mwalimu wa Taaluma</small></div></div>
        <p className="side-label">MENU YA TAALUMA</p>
        {menu.map(({ key, label, Icon, children }) => !children ? (
          <button key={key} className={tab === key ? 'active' : ''} onClick={() => go(key)}>
            <Icon size={19} />{label}<ChevronRight size={16} className="side-arrow" />
          </button>
        ) : (
          <div key={key}>
            <button className={children.some(c => c[0] === tab) ? 'active' : ''}
              onClick={() => setOpen(o => ({ ...o, [key]: !o[key] }))}>
              <Icon size={19} />{label}
              {open[key] ? <ChevronDown size={16} className="side-arrow" /> : <ChevronRight size={16} className="side-arrow" />}
            </button>
            {open[key] && children.map(([k, l, I]) => (
              <button key={k} className={tab === k ? 'active' : ''} onClick={() => go(k)}
                style={{ paddingLeft: 44, fontSize: 14 }}>
                <I size={16} />{l}
              </button>
            ))}
          </div>
        ))}
        <button className="logout" onClick={() => { logout(); navigate('/login'); }}><LogOut size={18} /> Toka</button>
      </aside>
      <main className="admin-main">
        <div className="topbar"><div><h3 style={{color:'#fff'}}>{labels[tab]}</h3>
          <p style={{color:'#cbd5e1'}}>{user?.firstName} {user?.lastName}</p></div></div>
        <section className="hero"><div>
          <h1>Karibu, {user?.firstName}</h1>
          <p>Ratiba kuu, ripoti za walimu, mitihani na matokeo viko chini yako. Mkuu anapitisha matokeo yawe public.</p>
        </div></section>
        {tab === 'home' && <AcademicHome go={go} />}
        {tab === 'timetable' && <TimetablePanel />}
        {tab === 'reports' && <AcademicReports />}
        {tab === 'exams' && <ExamsPanel mode="academic" />}
        {tab === 'results' && <ResultsSystem mode="academic" />}
        {tab === 'teachers' && <AcademicTeachers />}
        {tab === 'announcements' && <AcademicAnnouncements />}
      </main>
    </div>
  );
}

