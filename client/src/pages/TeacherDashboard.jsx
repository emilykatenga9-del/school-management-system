import { useEffect, useState } from 'react';
import EventBanner from './EventBanner.jsx';
import BottomNav from './BottomNav.jsx';
import api from '../lib/api.js';
import ExamsPanel from './ExamsPanel.jsx';
import ResultsSystem from './ResultsSystem.jsx';
import TeacherForms from './TeacherForms.jsx';
import TeacherSubmissions from './TeacherSubmissions.jsx';
import { MyReports, Attendance, Events } from './TeacherExtras.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import { useNavigate } from 'react-router-dom';
import { LayoutDashboard, ClipboardCheck, FileText, Megaphone, LogOut, GraduationCap, ChevronRight, ChevronDown, BookOpen, Award, Inbox, FileCheck, CalendarCheck, CalendarDays } from 'lucide-react';
const menu = [
  { key:'home', label:'Home', Icon:LayoutDashboard },
  { key:'darasani', label:'Assignment za Classni', Icon:BookOpen, children:[['forms','Reports & Assignment',ClipboardCheck],['reports','Reports Zangu',FileCheck],['attendance','Attendance',CalendarCheck],['submissions','Assignment Zilizowasilishwa',Inbox]] },
  { key:'mitihani', label:'Exams & Marks', Icon:Award, children:[['exams','Marks za Subjects Yangu',FileText],['results','Results Form I-VI',FileText]] },
  { key:'events', label:'Matukio', Icon:CalendarDays },
  { key:'announcements', label:'Announcements', Icon:Megaphone },
];
const labels = { home:'Home', forms:'Reports & Assignment', submissions:'Assignment Zilizowasilishwa', exams:'Marks za Subjects Yangu', results:'Results Form I-VI', announcements:'Announcements', reports:'Reports Zangu', attendance:'Attendance', events:'Matukio' };
function Announcements(){
  const [ann,setAnn]=useState([]);
  useEffect(()=>{ api.get('/teacher/announcements').then(r=>setAnn(r.data.data||[])).catch(()=>{}); },[]);
  return <div className="card"><h3 className="card-title">Announcements</h3>
    {ann.length===0 ? <p className="muted">No announcements yet.</p> :
      ann.map(a=><div key={a._id} style={{borderBottom:'1px solid #e2e8f0',padding:'10px 0'}}><b>{a.title}</b><p style={{margin:'4px 0'}}>{a.content}</p><small className="muted">{new Date(a.createdAt).toLocaleDateString('en-GB')}</small></div>)}
  </div>;
}
export default function TeacherDashboard(){
  const { user, logout } = useAuth(); const navigate = useNavigate();
  const [tab,setTab]=useState('home'); const [open,setOpen]=useState({darasani:true,mitihani:true});
  const [exams,setExams]=useState([]); const [classes,setClasses]=useState([]);
  useEffect(()=>{
    api.get('/teacher/exams').then(r=>setExams(r.data.data||[])).catch(()=>{});
    api.get('/teacher/my-classes').then(r=>setClasses(r.data.data||[])).catch(()=>{});
  },[]);
  const go=(k)=>{ setTab(k); const p=menu.find(m=>m.children?.some(c=>c[0]===k)); if(p) setOpen(o=>({...o,[p.key]:true})); };
  const bilaMarks=exams.filter(x=>!(x.results||[]).length && x.resultStatus==='draft').length;
  return <div className="admin-shell">
    <aside className="admin-side">
      <div className="admin-logo"><span className="logo-badge"><GraduationCap size={26}/></span><div><b>Teacher</b><small>{user?.firstName} {user?.lastName}</small></div></div>
      <p className="side-label">MENU YANGU</p>
      {menu.map(({key,label,Icon,children})=>!children ? (
        <button key={key} className={tab===key?'active':''} onClick={()=>go(key)}><Icon size={19}/>{label}<ChevronRight size={16} className="side-arrow"/></button>
      ) : (
        <div key={key}>
          <button className={children.some(c=>c[0]===tab)?'active':''} onClick={()=>setOpen(o=>({...o,[key]:!o[key]}))}><Icon size={19}/>{label}{open[key]?<ChevronDown size={16} className="side-arrow"/>:<ChevronRight size={16} className="side-arrow"/>}</button>
          {open[key] && children.map(([k,l,I])=><button key={k} className={tab===k?'active':''} onClick={()=>go(k)} style={{paddingLeft:44,fontSize:14}}><I size={16}/>{l}</button>)}
        </div>
      ))}
      <button className="logout" onClick={()=>{logout();navigate('/login');}}><LogOut size={18}/> Logout</button>
    </aside>
    <main className="admin-main">
      <div className="topbar"><div><h3 style={{color:'#fff'}}>{labels[tab]}</h3><p style={{color:'#cbd5e1'}}>{user?.firstName} {user?.lastName}</p></div></div>
      <section className="hero"><div><h1>Welcome, {user?.firstName}</h1><p>Reports ya kufundisha, assignment na alama za masomo yako viko hapa.</p></div></section><EventBanner />
      {tab==='home' && <>
        <div className="module-grid">
          <button className="module-box" onClick={()=>go('exams')} style={{textAlign:'left',cursor:'pointer',border:'none',color:'#f8fafc'}}><FileText size={22} color="#2563eb"/><b>Exams ya masomo yangu</b><span className="module-big" style={{color:'#fff'}}>{exams.length}</span><span>{bilaMarks} bado hazina alama</span></button>
          <button className="module-box" onClick={()=>go('forms')} style={{textAlign:'left',cursor:'pointer',border:'none',color:'#f8fafc'}}><BookOpen size={22} color="#16a34a"/><b>Classes yangu</b><span className="module-big" style={{color:'#fff'}}>{classes.length}</span><span>{classes.map(c=>c.className).join(', ')||'No class bado'}</span></button>
        </div>
        <div className="card"><h3 className="card-title">Assignment zinazosubiri</h3>{bilaMarks>0?<p>📌 Exams {bilaMarks} ya masomo yako bado haina alama. Academic anasubiri.</p>:<p className="muted">No kinachosubiri. Assignment safi. ✅</p>}</div>
      </>}
      {tab==='forms' && <TeacherForms/>}
      {tab==='submissions' && <TeacherSubmissions/>}
      {tab==='exams' && <ExamsPanel mode="teacher"/>}
      {tab==='results' && <ResultsSystem mode="teacher"/>}
      {tab==='reports' && <MyReports/>}
      {tab==='attendance' && <Attendance/>}
      {tab==='events' && <Events/>}
      {tab==='announcements' && <Announcements/>}
    </main><BottomNav menu={menu} tab={tab} go={setTab} onLogout={() => { logout(); navigate('/login'); }} />
  </div>;
}









