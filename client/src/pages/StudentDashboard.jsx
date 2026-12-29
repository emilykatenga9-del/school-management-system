import { useEffect, useState } from 'react';
import EventBanner from './EventBanner.jsx';
import BottomNav from './BottomNav.jsx';
import api from '../lib/api.js';
import StudentSubmissions from './StudentSubmissions.jsx';
import PayBills from './PayBills.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import { useNavigate } from 'react-router-dom';
import { LayoutDashboard, BookOpen, ClipboardList, Award, CalendarCheck, Wallet, Megaphone, CalendarDays, MessageSquareWarning, LogOut, GraduationCap, ChevronRight, ChevronDown, FileText, NotebookPen, HelpCircle } from 'lucide-react';
const menu = [
  { key:'home', label:'Nyumbani', Icon:LayoutDashboard },
  { key:'masomo', label:'Masomo Yangu', Icon:BookOpen, children:[['lessons','Vipindi Vilivyofundishwa',NotebookPen],['resources','Notes & Resources',FileText],['homeworks','Homework',ClipboardList]] },
  { key:'kazi', label:'Kazi za Kufanya', Icon:ClipboardList, children:[['assignments','Assignments',FileText],['quizzes','Quizzes',HelpCircle]] },
  { key:'exams', label:'Mitihani', Icon:Award },
  { key:'attendance', label:'Mahudhurio Yangu', Icon:CalendarCheck },
  { key:'payments', label:'Malipo Yangu', Icon:Wallet },
  { key:'events', label:'Matukio', Icon:CalendarDays },
  { key:'announcements', label:'Matangazo', Icon:Megaphone },
  { key:'complaints', label:'Malalamiko', Icon:MessageSquareWarning },
];
const labels = { home:'Nyumbani', lessons:'Vipindi Vilivyofundishwa', resources:'Notes & Resources', homeworks:'Homework', assignments:'Assignments', quizzes:'Quizzes', exams:'Mitihani', attendance:'Mahudhurio Yangu', payments:'Malipo Yangu', events:'Matukio', announcements:'Matangazo', complaints:'Malalamiko' };
const titleOf = (x) => x.title || x.assignmentName || x.resourceName || x.subject || x.name || 'Bila jina';
const subOf = (x) => [x.subject && x.title ? x.subject : null, x.description || x.resourceDescription || x.instructions || x.teacherNotes || x.content, x.location, x.status].filter(Boolean).join(' | ');
const dateOf = (x) => { const d = x.dueDate || x.startDate || x.examDate || x.date || x.createdAt; return d ? new Date(d).toLocaleDateString('en-GB') : ''; };
function List({ path, empty }) {
  const [items,setItems]=useState(null); const [err,setErr]=useState('');
  useEffect(()=>{ api.get(path).then(r=>setItems(r.data.data||[])).catch(e=>setErr(e.response?.data?.message||e.message)); },[path]);
  if (err) return <div className="card"><p style={{color:'red'}}>{err}</p></div>;
  if (!items) return <div className="card"><p className="muted">Inapakia...</p></div>;
  return <div className="card"><h3 className="card-title">{labels[path.split('/').pop()] || ''} ({items.length})</h3>
    {items.length===0 ? <p className="muted">{empty}</p> : items.map(x=>
      <div key={x._id} style={{borderBottom:'1px solid #e2e8f0',padding:'10px 0'}}>
        <b>{titleOf(x)}</b>
        {subOf(x) && <p style={{margin:'4px 0'}}>{subOf(x)}</p>}
        <small className="muted">{dateOf(x)}</small>
        {(x.fileUrl||x.resourceUrl||x.assignmentFileUrl) && <> <a href={(''+(x.fileUrl||x.resourceUrl||x.assignmentFileUrl)).startsWith('/') ? (import.meta.env.VITE_API_URL || 'http://localhost:5000') + ''+(x.fileUrl||x.resourceUrl||x.assignmentFileUrl) : (x.fileUrl||x.resourceUrl||x.assignmentFileUrl)} target="_blank" rel="noreferrer">Fungua PDF</a></>}
      </div>)}
  </div>;
}
function Complaints(){
  const [items,setItems]=useState([]); const [f,setF]=useState({category:'Academic',severity:'Medium'}); const [msg,setMsg]=useState('');
  const load=()=>api.get('/student/complaints').then(r=>setItems(r.data.data||[])).catch(()=>{});
  useEffect(()=>{ load(); },[]);
  const send=async(e)=>{ e.preventDefault(); try{ await api.post('/student/complaints',f); setMsg('Lalamiko limetumwa ✅'); e.target.reset(); setF({category:'Academic',severity:'Medium'}); load(); }catch(err){ setMsg(err.response?.data?.message||err.message); } };
  return <div className="card"><h3 className="card-title">Tuma Lalamiko</h3>
    {msg && <p>{msg}</p>}
    <form className="admin-form" onSubmit={send}>
      <input required maxLength="100" placeholder="Kichwa cha lalamiko" onChange={e=>setF({...f,title:e.target.value})} />
      <input required maxLength="500" placeholder="Eleza tatizo" onChange={e=>setF({...f,description:e.target.value})} />
      <select value={f.category} onChange={e=>setF({...f,category:e.target.value})}>
        {['Academic','Discipline','Facilities','Hostel','Transport','Finance','Staff','IT','Health','Other'].map(c=><option key={c} value={c}>{c}</option>)}
      </select>
      <select value={f.severity} onChange={e=>setF({...f,severity:e.target.value})}>
        <option value="Low">Kawaida</option><option value="Medium">Muhimu</option><option value="High">Muhimu sana</option>
      </select>
      <button>Tuma</button>
    </form>
    <h3 className="card-title" style={{marginTop:20}}>Malalamiko Yangu ({items.length})</h3>
    {items.length===0 ? <p className="muted">Hujatuma lalamiko lolote.</p> : items.map(x=>
      <div key={x._id} style={{borderBottom:'1px solid #e2e8f0',padding:'10px 0'}}><b>{x.title}</b><p style={{margin:'4px 0'}}>{x.description}</p><small className="muted">{x.category} | {x.status} | {dateOf(x)}</small></div>)}
  </div>;
}
export default function StudentDashboard(){
  const { user, logout } = useAuth(); const navigate = useNavigate();
  const [tab,setTab]=useState('home'); const [open,setOpen]=useState({masomo:true,kazi:true});
  const [ann,setAnn]=useState([]); const [asg,setAsg]=useState([]); const [mine,setMine]=useState([]); const [att,setAtt]=useState([]); const [pay,setPay]=useState([]);
  useEffect(()=>{
    api.get('/student/announcements').then(r=>setAnn(r.data.data||[])).catch(()=>{});
    api.get('/student/assignments').then(r=>setAsg(r.data.data||[])).catch(()=>{});
    api.get('/student/my-submissions').then(r=>setMine(r.data.data||[])).catch(()=>{});
    api.get('/student/attendance').then(r=>setAtt(r.data.data||[])).catch(()=>{});
    api.get('/student/payments').then(r=>setPay(r.data.data||[])).catch(()=>{});
  },[]);
  const go=(k)=>{ setTab(k); const p=menu.find(m=>m.children?.some(c=>c[0]===k)); if(p) setOpen(o=>({...o,[p.key]:true})); };
  const pending=asg.filter(a=>!mine.some(m=>(m.assignment?._id||m.assignment)===a._id)).length;
  const attPct=att.length?Math.round(att.filter(x=>x.status==='present'||x.status==='late').length/att.length*100):0;
  const balance=pay.reduce((s,x)=>s+Math.max((x.amount||0)-(x.amountPaid||0),0),0);
  const box=(k,Icon,color,t,big,small)=><button className="module-box" onClick={()=>go(k)} style={{textAlign:'left',cursor:'pointer',border:'none',color:'#f8fafc'}}><Icon size={22} color={color}/><b>{t}</b><span className="module-big" style={{color:'#fff'}}>{big}</span><span>{small}</span></button>;
  return <div className="admin-shell">
    <aside className="admin-side">
      <div className="admin-logo"><span className="logo-badge"><GraduationCap size={26}/></span><div><b>Mwanafunzi</b><small>{user?.firstName} {user?.lastName}</small></div></div>
      <p className="side-label">MENU YANGU</p>
      {menu.map(({key,label,Icon,children})=>!children ? (
        <button key={key} className={tab===key?'active':''} onClick={()=>go(key)}><Icon size={19}/>{label}<ChevronRight size={16} className="side-arrow"/></button>
      ) : (
        <div key={key}>
          <button className={children.some(c=>c[0]===tab)?'active':''} onClick={()=>setOpen(o=>({...o,[key]:!o[key]}))}><Icon size={19}/>{label}{open[key]?<ChevronDown size={16} className="side-arrow"/>:<ChevronRight size={16} className="side-arrow"/>}</button>
          {open[key] && children.map(([k,l,I])=><button key={k} className={tab===k?'active':''} onClick={()=>go(k)} style={{paddingLeft:44,fontSize:14}}><I size={16}/>{l}</button>)}
        </div>
      ))}
      <button className="logout" onClick={()=>{logout();navigate('/login');}}><LogOut size={18}/> Toka</button>
    </aside>
    <main className="admin-main">
      <div className="topbar"><div><h3 style={{color:'#fff'}}>{labels[tab]}</h3><p style={{color:'#cbd5e1'}}>{user?.firstName} {user?.lastName}</p></div></div>
      <section className="hero"><div><h1>Karibu, {user?.firstName}</h1><p>Assignments, notes, mitihani na malipo yako viko hapa.</p></div></section><EventBanner />
      {tab==='home' && <>
        <div className="module-grid">
          {box('assignments',ClipboardList,'#dc2626','Assignments zinazosubiri',pending,'kati ya '+asg.length+' zote')}
          {box('announcements',Megaphone,'#2563eb','Matangazo',ann.length,ann[0]?.title||'Hakuna tangazo jipya')}
          {box('attendance',CalendarCheck,'#16a34a','Mahudhurio',attPct+'%',att.length+' siku zilizorekodiwa')}
          {box('payments',Wallet,'#d97706','Balance ya malipo',balance.toLocaleString()+' TZS',pay.length+' bili')}
        </div>
        <div className="card"><h3 className="card-title">Kinachokusubiri</h3>{pending>0?<p>📌 Una assignment {pending} ambazo hujawasilisha bado.</p>:<p className="muted">Hakuna kinachokusubiri. Kazi safi. ✅</p>}</div>
      </>}
      {tab==='lessons' && <List path="/student/lessons" empty="Hakuna vipindi vilivyorekodiwa bado."/>}
      {tab==='resources' && <List path="/student/resources" empty="Hakuna notes bado."/>}
      {tab==='homeworks' && <List path="/student/homeworks" empty="Hakuna homework bado."/>}
      {tab==='assignments' && <StudentSubmissions/>}
      {tab==='quizzes' && <List path="/student/quizzes" empty="Hakuna quiz bado."/>}
      {tab==='exams' && <List path="/student/exams" empty="Hakuna mitihani bado."/>}
      {tab==='attendance' && <List path="/student/attendance" empty="Mahudhurio hayajarekodiwa bado."/>}
      {tab==='payments' && <PayBills role="student"/>}
      {tab==='events' && <List path="/student/events" empty="Hakuna matukio bado."/>}
      {tab==='announcements' && <List path="/student/announcements" empty="Hakuna matangazo bado."/>}
      {tab==='complaints' && <Complaints/>}
    </main><BottomNav menu={menu} tab={tab} go={setTab} onLogout={() => { logout(); navigate('/login'); }} />
  </div>;
}



