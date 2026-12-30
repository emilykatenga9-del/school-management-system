import { useState, useEffect } from 'react';
import EventBanner from './EventBanner.jsx';
import ExamsPanel from './ExamsPanel.jsx';
import TimetablePanel from './TimetablePanel.jsx';
import ResultsSystem from './ResultsSystem.jsx';
import AcademicReports from './AcademicReports.jsx';
import { AcademicHome, AcademicTeachers, AcademicAnnouncements } from './AcademicHome.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import { useNavigate } from 'react-router-dom';
import { LayoutDashboard, CalendarDays, ClipboardCheck, FileText, BarChart3, Users, Megaphone, LogOut, MoreHorizontal, X } from 'lucide-react';

const main = [
  ['home', 'Home', LayoutDashboard],
  ['timetable', 'Timetable', CalendarDays],
  ['results', 'Results', BarChart3],
  ['teachers', 'Teachers', Users],
];
const more = [
  ['reports', 'Teacher Reports', ClipboardCheck],
  ['exams', 'Exams', FileText],
  ['announcements', 'Announcements', Megaphone],
];
const labels = { home:'Home', timetable:'Master Timetable', results:'Results Form I-VI', teachers:'Teachers & Subjects', reports:'Teacher Reports', exams:'Exams', announcements:'Announcements' };

export default function AcademicDashboard() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [tab, setTab] = useState('home');
  const [sheet, setSheet] = useState(false);
  const go = (k) => { setTab(k); setSheet(false); window.scrollTo(0,0); document.querySelector('.admin-main')?.scrollTo(0,0); };
  useEffect(()=>{ document.querySelector('.admin-main')?.scrollTo(0,0); window.scrollTo(0,0); },[tab]);
  const inMore = more.some(m => m[0] === tab);
  return (
    <div className="admin-shell acad">
      <aside className="admin-side">
        <div className="admin-logo"><img src="/icon-192.png" alt="St. Newman" className="logo-img" />
          <div><b>St. Newman</b><small>Academic Office</small></div></div>
        <p className="side-label">ACADEMIC MENU</p>
        {[...main, ...more].map(([k, l, I]) => (
          <button key={k} className={tab === k ? 'active' : ''} onClick={() => go(k)}><I size={19} />{l}</button>
        ))}
        <button className="logout" onClick={() => { logout(); navigate('/login'); }}><LogOut size={18} /> Logout</button>
      </aside>
      <main className="admin-main">
        <div className="topbar acad-top">
          <img src="/icon-192.png" alt="" className="logo-img small" />
          <div className="acad-title"><h3>{labels[tab]}</h3><p>{user?.firstName} {user?.lastName} · Academic Teacher</p></div>
          <span className="avatar">{user?.firstName?.[0]}{user?.lastName?.[0]}</span>
        </div>
        {tab === 'home' && (
          <section className="hero"><small>ST. JOHN HENRY NEWMAN</small>
            <h1>Welcome, {user?.firstName}</h1>
            <p>Master timetable, teacher reports, exams and results are under you.</p>
          </section>
        )}
        {tab === 'home' && <EventBanner />}
        {tab === 'home' && <AcademicHome go={go} />}
        {tab === 'timetable' && <TimetablePanel />}
        {tab === 'reports' && <AcademicReports />}
        {tab === 'exams' && <ExamsPanel mode="academic" />}
        {tab === 'results' && <ResultsSystem mode="academic" />}
        {tab === 'teachers' && <AcademicTeachers />}
        {tab === 'announcements' && <AcademicAnnouncements />}
      </main>
      <nav className="acad-nav">
        {main.map(([k, l, I]) => (
          <button key={k} className={tab === k ? 'active' : ''} onClick={() => go(k)}><I size={22} /><span>{l}</span></button>
        ))}
        <button className={inMore ? 'active' : ''} onClick={() => setSheet(true)}><MoreHorizontal size={22} /><span>Zaidi</span></button>
      </nav>
      {sheet && (
        <div className="sheet-bg" onClick={() => setSheet(false)}>
          <div className="sheet" onClick={e => e.stopPropagation()}>
            <div className="sheet-head"><b>Zaidi</b><button onClick={() => setSheet(false)}><X size={20} /></button></div>
            {more.map(([k, l, I]) => (
              <button key={k} className="sheet-item" onClick={() => go(k)}><I size={20} />{l}</button>
            ))}
            <button className="sheet-item danger" onClick={() => { logout(); navigate('/login'); }}><LogOut size={20} />Logout</button>
          </div>
        </div>
      )}
    </div>
  );
}















