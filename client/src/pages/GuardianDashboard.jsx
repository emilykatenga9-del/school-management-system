import { useEffect, useState } from 'react';
import EventBanner from './EventBanner.jsx';
import BottomNav from './BottomNav.jsx';
import api from '../lib/api.js';
import PayBills from './PayBills.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import { useNavigate } from 'react-router-dom';
import { LayoutDashboard, Users, Wallet, CalendarCheck, ClipboardList, FileText, Megaphone, CalendarDays, MessageSquareWarning, LogOut, GraduationCap, ChevronRight } from 'lucide-react';
const menu=[['home','Nyumbani',LayoutDashboard],['students','Watoto Wangu',Users],['payments','Ada & Malipo',Wallet],['attendance','Mahudhurio',CalendarCheck],['assignments','Assignments',ClipboardList],['submissions','Kazi Zilizowasilishwa',FileText],['resources','Notes & Resources',FileText],['events','Matukio',CalendarDays],['announcements','Matangazo',Megaphone],['complaints','Malalamiko',MessageSquareWarning]];
const titleOf=(x)=>x.title||x.assignmentName||x.resourceName||x.assignment?.assignmentName||x.category||'Bila jina';
const subOf=(x)=>[x.student?.user?x.student.user.firstName+' '+x.student.user.lastName:null,x.class?.className,x.description||x.content||x.message,x.status,x.date?new Date(x.date).toLocaleDateString():null,x.dueDate?'Mwisho: '+new Date(x.dueDate).toLocaleDateString():null].filter(Boolean).join(' | ');
function List({path,empty}){ const [items,setItems]=useState([]);
  useEffect(()=>{api.get(path).then(r=>setItems(r.data.data||[])).catch(()=>{});},[path]);
  return <div className="card"><h3 className="card-title">Jumla: {items.length}</h3>
    {items.length===0?<p className="muted">{empty}</p>:items.map(x=><div key={x._id} style={{borderBottom:'1px solid #e2e8f0',padding:'9px 0'}}><b>{titleOf(x)}</b><p style={{margin:'3px 0'}} className="muted">{subOf(x)}</p></div>)}
  </div>; }
function Complaints(){ const [items,setItems]=useState([]); const [msg,setMsg]=useState('');
  const load=()=>api.get('/guardian/complaints').then(r=>setItems(r.data.data||[])).catch(()=>{});
  useEffect(load,[]);
  const send=async(e)=>{e.preventDefault(); const f=new FormData(e.target);
    try{ await api.post('/guardian/complaints',{category:f.get('category'),severity:'Medium',message:f.get('message')}); setMsg('Lalamiko limetumwa ✅'); e.target.reset(); load(); }
    catch(err){ setMsg(err.response?.data?.message||err.message); } };
  return <div className="card"><h3 className="card-title">Malalamiko Yangu ({items.length})</h3>
    <form onSubmit={send} style={{display:'flex',gap:10,flexWrap:'wrap',marginBottom:14}}>
      <select name="category" style={{padding:10,borderRadius:8,border:'1px solid #cbd5e1'}}>{['Academic','Discipline','Facilities','Transport','Finance','Health','Other'].map(c=><option key={c}>{c}</option>)}</select>
      <input name="message" required placeholder="Andika lalamiko lako..." style={{padding:10,borderRadius:8,border:'1px solid #cbd5e1',flex:1,minWidth:220}}/>
      <button className="btn">Tuma</button></form>
    {msg&&<p>{msg}</p>}
    {items.map(x=><div key={x._id} style={{borderBottom:'1px solid #e2e8f0',padding:'9px 0'}}><b>{x.category}</b><p style={{margin:'3px 0'}}>{x.message}</p><small className="muted">{x.status} | {new Date(x.createdAt).toLocaleDateString()}</small></div>)}
  </div>; }
export default function GuardianDashboard(){ const {user,logout}=useAuth(); const navigate=useNavigate(); const [tab,setTab]=useState('home');
  const [kids,setKids]=useState([]); const [bills,setBills]=useState([]); const [ann,setAnn]=useState([]);
  useEffect(()=>{ api.get('/guardian/my-students').then(r=>setKids(r.data.data||[])).catch(()=>{});
    api.get('/guardian/payments').then(r=>setBills(r.data.data||[])).catch(()=>{});
    api.get('/guardian/announcements').then(r=>setAnn(r.data.data||[])).catch(()=>{}); },[]);
  const balance=bills.reduce((s,b)=>s+Math.max(b.amount-b.amountPaid,0),0);
  return <div className="admin-shell"><aside className="admin-side">
    <div className="admin-logo"><span className="logo-badge"><GraduationCap size={26}/></span><div><b>Mzazi / Mlezi</b><small>{user?.firstName} {user?.lastName}</small></div></div>
    <p className="side-label">MENU YANGU</p>
    {menu.map(([k,l,Icon])=><button key={k} className={tab===k?'active':''} onClick={()=>setTab(k)}><Icon size={19}/>{l}<ChevronRight size={16} className="side-arrow"/></button>)}
    <button className="logout" onClick={()=>{logout();navigate('/login');}}><LogOut size={18}/> Toka</button></aside>
    <main className="admin-main"><div className="topbar"><div><h3 style={{color:'#fff'}}>{menu.find(m=>m[0]===tab)?.[1]}</h3><p style={{color:'#cbd5e1'}}>{user?.firstName} {user?.lastName}</p></div></div>
    <section className="hero"><div><h1>Karibu, {user?.firstName}</h1><p>Watoto wako, ada, mahudhurio na matangazo viko hapa. Unaweza kulipa ada moja kwa moja.</p></div></section><EventBanner />
    {tab==='home'&&<><div className="module-grid">
      <button className="module-box" onClick={()=>setTab('students')} style={{textAlign:'left',cursor:'pointer',border:'none'}}><Users size={22} color="#2563eb"/><b>Watoto Wangu</b><span className="module-big">{kids.length}</span><span>{kids.map(k=>k.user?.firstName).join(', ')||'Hakuna bado'}</span></button>
      <button className="module-box" onClick={()=>setTab('payments')} style={{textAlign:'left',cursor:'pointer',border:'none'}}><Wallet size={22} color="#d97706"/><b>Deni la Ada</b><span className="module-big">{balance.toLocaleString()} TZS</span><span>{bills.length} bili, bonyeza kulipa</span></button>
      <button className="module-box" onClick={()=>setTab('announcements')} style={{textAlign:'left',cursor:'pointer',border:'none'}}><Megaphone size={22} color="#7c3aed"/><b>Matangazo</b><span className="module-big">{ann.length}</span><span>{ann[0]?.title||'Hakuna tangazo jipya'}</span></button>
    </div></>}
    {tab==='students'&&<div className="card"><h3 className="card-title">Watoto Wangu ({kids.length})</h3>
      {kids.length===0?<p className="muted">Hakuna mwanafunzi aliyeunganishwa nawe bado. Wasiliana na Registrar.</p>:
      kids.map(k=><div key={k._id} style={{borderBottom:'1px solid #e2e8f0',padding:'10px 0'}}><b>{k.user?.firstName} {k.user?.lastName}</b><p style={{margin:'3px 0'}} className="muted">{k.class?.className||'Hana darasa'} | {k.user?.email}</p></div>)}</div>}
    {tab==='payments'&&<PayBills role="guardian"/>}
    {tab==='attendance'&&<List path="/guardian/attendance" empty="Mahudhurio hayajarekodiwa bado."/>}
    {tab==='assignments'&&<List path="/guardian/assignments" empty="Hakuna assignments bado."/>}
    {tab==='submissions'&&<List path="/guardian/submissions" empty="Hakuna kazi zilizowasilishwa bado."/>}
    {tab==='resources'&&<List path="/guardian/resources" empty="Hakuna notes bado."/>}
    {tab==='events'&&<List path="/guardian/events" empty="Hakuna matukio bado."/>}
    {tab==='announcements'&&<List path="/guardian/announcements" empty="Hakuna matangazo bado."/>}
    {tab==='complaints'&&<Complaints/>}
    </main><BottomNav menu={menu} tab={tab} go={setTab} onLogout={() => { logout(); navigate('/login'); }} /></div>; }

