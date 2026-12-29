import { useEffect, useState } from 'react';
import EventBanner from './EventBanner.jsx';
import BottomNav from './BottomNav.jsx';
import api from '../lib/api.js';
import TransactionsPanel from './TransactionsPanel.jsx';
import RegisterPanel from './RegisterPanel.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import { useNavigate } from 'react-router-dom';
import { LayoutDashboard, Users, UserCheck, School, CalendarCheck, Wallet, Megaphone, MessageSquareWarning, CalendarDays, LogOut, GraduationCap, ChevronRight, KeyRound } from 'lucide-react';
const menu=[['home','Nyumbani',LayoutDashboard],['students','Wanafunzi',Users],['guardians','Wazazi',UserCheck],['classes','Madarasa',School],['teachers','Walimu',Users],['register','Usajili Mpya',Users],['staff','Wafanyakazi',Users],['attendance','Mahudhurio',CalendarCheck],['transactions','Malipo Yaliyoingia',Wallet],['complaints','Malalamiko',MessageSquareWarning],['events','Matukio',CalendarDays],['announcements','Matangazo',Megaphone]];
const nameOf=(x)=>x.user?x.user.firstName+' '+x.user.lastName:(x.firstName?x.firstName+' '+x.lastName:(x.className||x.title||x.subject||'Bila jina'));
const subOf=(x)=>[x.class?.className||x.classCode,x.guardian?.user?('Mzazi: '+x.guardian.user.firstName+' '+x.guardian.user.lastName):null,x.user?.email||x.email,x.phone||x.user?.phone,x.status,x.content,x.date?new Date(x.date).toLocaleDateString():null].filter(Boolean).join(' | ');
function List({path,empty,reset}){ const [items,setItems]=useState([]); const [q,setQ]=useState('');
  useEffect(()=>{api.get(path).then(r=>setItems(r.data.data||[])).catch(()=>{});},[path]);
  const shown=items.filter(x=>JSON.stringify(x).toLowerCase().includes(q.toLowerCase()));
  const doReset=async(x)=>{ const pw=window.prompt('Password mpya ya '+nameOf(x)+':','1234'); if(pw===null) return;
    try{ const r=await api.patch(path+'/'+x._id+'/reset-password',{password:pw}); alert(r.data.message+'\nMwambie mwanafunzi aingie nayo.'); }
    catch(e){ alert(e.response?.data?.message||'Imeshindikana, jaribu tena'); } };
  return <div className="card"><h3 className="card-title">Jumla: {items.length}</h3>
    <input value={q} onChange={e=>setQ(e.target.value)} placeholder="Tafuta..." style={{padding:10,borderRadius:8,border:'1px solid #cbd5e1',marginBottom:12,minWidth:240}}/>
    {shown.length===0?<p className="muted">{empty}</p>:shown.map(x=><div key={x._id} style={{borderBottom:'1px solid #e2e8f0',padding:'9px 0',display:'flex',justifyContent:'space-between',alignItems:'center',gap:10}}><div><b>{nameOf(x)}</b><p style={{margin:'3px 0'}} className="muted">{subOf(x)}</p></div>
      {reset&&<button onClick={()=>doReset(x)} style={{flex:'0 0 auto',display:'flex',alignItems:'center',gap:6,padding:'8px 12px',borderRadius:999,border:'1px solid #cbd5e1',background:'#fff',cursor:'pointer',fontSize:13}}><KeyRound size={15}/> Rudisha Password</button>}
    </div>)}
  </div>; }
export default function RegistrarDashboard(){ const {user,logout}=useAuth(); const navigate=useNavigate(); const [tab,setTab]=useState('home');
  const [counts,setCounts]=useState({});
  useEffect(()=>{['students','guardians','classes','teachers'].forEach(k=>api.get('/registrar/'+k).then(r=>setCounts(c=>({...c,[k]:(r.data.data||[]).length}))).catch(()=>{}));},[]);
  return <div className="admin-shell"><aside className="admin-side">
    <div className="admin-logo"><span className="logo-badge"><GraduationCap size={26}/></span><div><b>Registrar Office</b><small>Usajili & Kumbukumbu</small></div></div>
    <p className="side-label">MENU YA USAJILI</p>
    {menu.map(([k,l,Icon])=><button key={k} className={tab===k?'active':''} onClick={()=>setTab(k)}><Icon size={19}/>{l}<ChevronRight size={16} className="side-arrow"/></button>)}
    <button className="logout" onClick={()=>{logout();navigate('/login');}}><LogOut size={18}/> Toka</button></aside>
    <main className="admin-main"><div className="topbar"><div><h3 style={{color:'#fff'}}>{menu.find(m=>m[0]===tab)?.[1]}</h3><p style={{color:'#cbd5e1'}}>{user?.firstName} {user?.lastName}</p></div></div>
    <section className="hero"><div><h1>Karibu, {user?.firstName}</h1><p>Udahili, kumbukumbu za wanafunzi na wazazi, na orodha za madarasa viko chini yako.</p></div></section><EventBanner />
    {tab==='home'&&<div className="module-grid">{[['students','Wanafunzi'],['guardians','Wazazi'],['classes','Madarasa'],['teachers','Walimu']].map(([k,l])=>
      <button key={k} className="module-box" onClick={()=>setTab(k)} style={{textAlign:'left',cursor:'pointer',border:'none'}}><b>{l}</b><span className="module-big">{counts[k]??'...'}</span><span>Bonyeza kuona orodha</span></button>)}</div>}
    {tab==='students'&&<List path="/registrar/students" empty="Hakuna wanafunzi bado." reset/>}
    {tab==='guardians'&&<List path="/registrar/guardians" empty="Hakuna wazazi bado."/>}
    {tab==='classes'&&<List path="/registrar/classes" empty="Hakuna madarasa bado."/>}
    {tab==='teachers'&&<List path="/registrar/teachers" empty="Hakuna walimu bado."/>}
    {tab==='attendance'&&<List path="/registrar/attendance" empty="Mahudhurio hayajarekodiwa bado."/>}
    {tab==='transactions'&&<TransactionsPanel role="registrar"/>}
    {tab==='complaints'&&<List path="/registrar/complaints" empty="Hakuna malalamiko."/>}
    {tab==='events'&&<List path="/registrar/events" empty="Hakuna matukio bado."/>}
    {tab==='register'&&<RegisterPanel role="registrar"/>}
    {tab==='staff'&&<List path="/registrar/staff" empty="Hakuna wafanyakazi bado."/>}
    {tab==='announcements'&&<List path="/registrar/announcements" empty="Hakuna matangazo bado."/>}
    </main><BottomNav menu={menu} tab={tab} go={setTab} onLogout={() => { logout(); navigate('/login'); }} /></div>; }
