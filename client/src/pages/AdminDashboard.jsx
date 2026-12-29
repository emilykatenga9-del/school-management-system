import { useEffect, useState } from 'react';
import EventBanner from './EventBanner.jsx';
import BottomNav from './BottomNav.jsx';
import { useNavigate } from 'react-router-dom';
import AdminExtras from './AdminExtras.jsx';
import ExamsPanel from './ExamsPanel.jsx';
import PaymentsPanel from './PaymentsPanel.jsx';
import ControlNumbersPanel from './ControlNumbersPanel.jsx';
import TransactionsPanel from './TransactionsPanel.jsx';
import AdminModules, { MODULES } from './AdminModules.jsx';
import { GraduationCap, Users, School, Wallet, LayoutDashboard, UserPlus, Wrench, LogOut, RefreshCw, CreditCard, Megaphone, CalendarDays, Search, Bell, ChevronRight, TrendingUp, Clock3, Moon, Sun, Camera, ClipboardCheck, FileText, BookOpen, Bus, BedDouble, HeartPulse, Banknote, BarChart3, ShieldCheck, Settings } from 'lucide-react';
const BASE = (import.meta.env.VITE_API_URL || 'http://localhost:5000') + '/api/admin';
const headers = () => ({ 'Content-Type': 'application/json', Authorization: 'Bearer ' + localStorage.getItem('adminToken') });
export default function AdminDashboard() {
  const navigate = useNavigate();
  const [lists, setLists] = useState({ classes: [], teachers: [], students: [], guardians: [], payments: [], announcements: [], events: [] });
  const [msg, setMsg] = useState(''); const [form, setForm] = useState({}); const [tab, setTab] = useState('overview'); const [q, setQ] = useState(''); const [me, setMe] = useState(null); const [showBell, setShowBell] = useState(false); const [dark, setDark] = useState(localStorage.getItem('adminTheme')==='dark');
  const load = async () => { const out = {};
    for (const k of Object.keys(lists)) { const res = await fetch(BASE + '/' + k, { headers: headers() });
      if (res.status === 401) return navigate('/admin/login');
      const data = await res.json(); out[k] = data.data || []; }
    setLists(out); };
  useEffect(() => { load(); fetch(BASE + '/me', { headers: headers() }).then(r=>r.json()).then(d=>setMe(d.admin||null)).catch(()=>{}); }, []);
  useEffect(() => { localStorage.setItem('adminTheme', dark ? 'dark' : 'light'); }, [dark]);
  const uploadPhoto = async (e) => { const file = e.target.files[0]; if (!file) return; setMsg('Inapakia picha...'); const fd = new FormData(); fd.append('photo', file); const res = await fetch(BASE + '/me/photo', { method: 'PATCH', headers: { Authorization: 'Bearer ' + localStorage.getItem('adminToken') }, body: fd }); const data = await res.json(); if (!res.ok) return setMsg('Error: ' + (data.message || res.status)); setMe(data.admin); setMsg('Profile picture imewekwa'); };
  const set = (k, v) => setForm((f) => ({ ...f, [k]: v }));
  const editClass = async (c) => { const className = window.prompt('Jina la darasa:', c.className); if (!className) return; const classCode = window.prompt('Code ya darasa:', c.classCode || ''); if (!classCode) return; const res = await fetch(BASE + '/classes/' + c._id, { method: 'PATCH', headers: headers(), body: JSON.stringify({ className, classCode }) }); const data = await res.json().catch(() => ({})); if (!res.ok) return setMsg('Error: ' + (data.message || res.status)); setMsg(className + ' imerekebishwa'); load(); };
  const editPerson = async (path, p, extra) => { const firstName = window.prompt('Jina la kwanza:', p.user?.firstName || ''); if (!firstName) return; const lastName = window.prompt('Jina la mwisho:', p.user?.lastName || ''); if (!lastName) return; const email = window.prompt('Email:', p.user?.email || ''); if (!email) return; const phone = window.prompt('Simu:', p.user?.phone || p.user?.contactInfo?.phone || ''); const body = { firstName, lastName, email, phone, gender: p.user?.gender, dateOfBirth: p.user?.dateOfBirth, ...extra }; const res = await fetch(BASE + '/' + path + '/' + p._id, { method: 'PATCH', headers: headers(), body: JSON.stringify(body) }); const data = await res.json().catch(() => ({})); if (!res.ok) return setMsg('Error: ' + (data.message || res.status)); setMsg(firstName + ' imerekebishwa'); load(); };
  const remove = async (path, id, label) => { if (!window.confirm('Una uhakika unataka kufuta ' + label + '? Haiwezi kurudishwa.')) return; const res = await fetch(BASE + '/' + path + '/' + id, { method: 'DELETE', headers: headers() }); const data = await res.json().catch(() => ({})); if (!res.ok) return setMsg('Error: ' + (data.message || res.status)); setMsg(label + ' imefutwa'); load(); };
  const create = async (e, path, fields) => { e.preventDefault(); setMsg(''); const body = {};
    fields.forEach((f) => { body[f] = form[path + '_' + f]; });
    if (path === 'teachers') body.classes = [body.classes];
    const res = await fetch(BASE + '/' + path, { method: 'POST', headers: headers(), body: JSON.stringify(body) });
    const data = await res.json();
    if (!res.ok) return setMsg('Error: ' + (data.message || res.status));
    setMsg(path + ' imesajiliwa'); e.target.reset(); load(); };
  const person = (path, extra) => (
    <form className="admin-form" onSubmit={(e) => create(e, path, ['firstName','lastName','email','password','gender','dateOfBirth','phone', ...extra.map(x=>x.name)])}>
      {['firstName','lastName','email','password','phone'].map((f) => (
        <input key={f} required type={f==='email'?'email':f==='password'?'password':'text'} placeholder={f} onChange={(e)=>set(path+'_'+f, e.target.value)} />))}
      <select required defaultValue="" onChange={(e)=>set(path+'_gender', e.target.value)}>
        <option value="" disabled>gender</option><option>male</option><option>female</option><option>other</option></select>
      <input required type="date" onChange={(e)=>set(path+'_dateOfBirth', e.target.value)} />
      {extra.map((x) => x.el)}<button>Sajili</button></form>);
  const classSelect = (path) => (
    <select key="cls" required defaultValue="" onChange={(e)=>set(path + (path==='students'?'_classId':'_classes'), e.target.value)}>
      <option value="" disabled>Chagua class</option>
      {lists.classes.map((c) => <option key={c._id} value={c._id}>{c.className}</option>)}</select>);
  const billed = lists.payments.reduce((s,p)=>s+(p.amount||0),0);
  const collected = lists.payments.reduce((s,p)=>s+(p.amountPaid||0),0);
  const pct = billed ? Math.round(collected/billed*100) : 0;
  const money = (n) => 'TZS ' + (n||0).toLocaleString();
  const byStatus = (s) => lists.payments.filter(p=>p.status===s).length;
  const maxStatus = Math.max(byStatus('paid'),byStatus('partial'),byStatus('unpaid'),1);
  const stats = [
    [GraduationCap,'Total Students',lists.students.length,'Wanafunzi waliosajiliwa','#2563eb'],
    [Users,'Total Teachers',lists.teachers.length,'Walimu waliosajiliwa','#7c3aed'],
    [School,'Total Classes',lists.classes.length,'Madarasa yanayoendeshwa','#059669'],
    [Wallet,'Revenue Collected',money(collected),pct+'% ya bili zote','#ea580c']];
  const menu = [['overview','Dashboard',LayoutDashboard],['register','Usajili',UserPlus],['students','Wanafunzi',Users],['teachers','Walimu',Users],['classes','Madarasa',School],['attendance','Mahudhurio',ClipboardCheck],['exams','Mitihani & Matokeo',FileText],['timetable','Teachers Report',CalendarDays],['fees','Ada & Malipo',Wallet],['control','Control Number',Wallet],['extras','Extras',Wrench],['library','Maktaba',BookOpen],['transport','Usafiri',Bus],['hostel','Bweni / Hostel',BedDouble],['health','Afya',HeartPulse],['payroll','Mishahara',Banknote],['reports','Ripoti',BarChart3],['users','Watumiaji & Ruhusa',ShieldCheck],['settings','Mipangilio',Settings]];
  const recentPays = lists.payments.slice(-6).reverse().filter(p=>JSON.stringify(p).toLowerCase().includes(q.toLowerCase()));
  return (
    <div className={dark ? "admin-shell dark" : "admin-shell"}>
      <aside className="admin-side">
        <div className="admin-logo"><span className="logo-badge"><GraduationCap size={26} /></span><div><b>School Admin</b><small>Management System</small></div></div>
        <p className="side-label">MAIN MENU</p>
        {menu.map(([k,label,Icon])=><button key={k} className={tab===k?'active':''} onClick={()=>setTab(k)}><Icon size={19} />{label}<ChevronRight size={16} className="side-arrow" /></button>)}
        <div className="side-card"><TrendingUp size={22} /><b>Collection {pct}%</b><small>{money(collected)} kati ya {money(billed)}</small>
          <div className="progress light"><div style={{width:pct+'%'}}></div></div></div>
        <button className="logout" onClick={() => { localStorage.removeItem('adminToken'); navigate('/admin/login'); }}><LogOut size={18} /> Toka</button>
      </aside>
      <main className="admin-main">
        <header className="topbar">
          <label className="search-box"><Search size={18} /><input placeholder="Tafuta payment, mwanafunzi..." value={q} onChange={e=>setQ(e.target.value)} /></label>
          <div className="top-actions"><button className="icon-btn" onClick={()=>setDark(!dark)} title={dark ? "Light mode" : "Dark mode"}>{dark ? <Sun size={18} /> : <Moon size={18} />}</button><button className="icon-btn" onClick={load} title="Refresh"><RefreshCw size={18} /></button>
            <button className="icon-btn bell" onClick={()=>setShowBell(!showBell)} title="Matangazo"><Bell size={18} />{lists.announcements.length>0 && <i>{lists.announcements.length}</i>}</button>
            <div className="profile"><label className="avatar" title="Badili profile picture">{me?.photo ? <img src={me.photo} alt="Admin" /> : (me?.firstName?.[0] || "A")}<i><Camera size={12} /></i><input type="file" accept="image/*" hidden onChange={uploadPhoto} /></label><div><b>{me ? me.firstName + " " + me.lastName : "Administrator"}</b><small>{me?.email || "Admin Account"}</small></div></div></div>
        </header>
        {showBell && <div className="card bell-panel"><div className="card-head"><h3 className="card-title"><Megaphone size={20} /> Matangazo ({lists.announcements.length})</h3><button className="link-btn" onClick={()=>setShowBell(false)}>Funga</button></div>{lists.announcements.slice().reverse().map(a=><div className="ann-row" key={a._id}><b>{a.title}</b><p>{a.content||a.message||""}</p></div>)}{lists.announcements.length===0 && <p className="muted">Hakuna matangazo.</p>}</div>}        <section className="hero"><div><small>{new Date().toLocaleDateString('en-GB',{weekday:'long',day:'numeric',month:'long',year:'numeric'})}</small>
          <h1>Karibu tena, {me?.firstName || "Admin"}</h1><p>Muhtasari wa shule kwa leo: wanafunzi, walimu, madarasa na malipo.</p></div>
          <div className="hero-btns"><button onClick={()=>setTab('register')}>Sajili Mpya</button><button className="ghost" onClick={()=>setTab('extras')}>Angalia Payments</button></div>
        </section><EventBanner />
        {msg && <div className="card"><p>{msg}</p></div>}        {me && !me.photo && <div className="card photo-prompt"><div><b>Weka profile picture yako</b><p>Bonyeza duara la jina lako juu kulia, chagua picha.</p></div><label className="upload-btn">Chagua Picha<input type="file" accept="image/*" hidden onChange={uploadPhoto} /></label></div>}
        {tab==='overview' && <>
          <div className="stat-grid">{stats.map(([Icon,label,value,sub,color])=>(
            <div className="stat-card" key={label}><div className="stat-head"><span style={{background:color+'1f',color}}><Icon size={26} strokeWidth={2.1} /></span></div>
              <small>{label}</small><h2>{value}</h2><p>{sub}</p></div>))}</div>
          <div className="dash-grid">
            <div className="left-col">
              <div className="card chart-card"><div className="card-head"><div><h3>Payments Performance</h3><small>Hali ya ukusanyaji wa ada</small></div><span className="pill">{pct}% Collected</span></div>
                <div className="chart-wrap">
                  <div className="donut" style={{background:'conic-gradient(#2563eb '+pct+'%, #e2e8f0 0)'}}><div><b>{pct}%</b><small>Collected</small></div></div>
                  <div className="bars">
                    {[['Paid',byStatus('paid'),'#22c55e'],['Partial',byStatus('partial'),'#f59e0b'],['Unpaid',byStatus('unpaid'),'#ef4444']].map(([label,n,color])=>(
                      <div className="bar-row" key={label}><span>{label}</span><div className="bar-track"><div style={{width:(n/maxStatus*100)+'%',background:color}}></div></div><b>{n}</b></div>))}
                    <div className="money-rows"><p><span>Billed</span><b>{money(billed)}</b></p><p><span>Collected</span><b>{money(collected)}</b></p><p><span>Outstanding</span><b>{money(billed-collected)}</b></p></div>
                  </div></div></div>
              <div className="card"><div className="card-head"><div><h3>Recent Payments</h3><small>Malipo ya hivi karibuni</small></div>
                <button className="link-btn" onClick={()=>setTab('extras')}>View All</button></div>
                {recentPays.length===0 ? <div className="empty"><CreditCard size={34} /><b>Hakuna payments bado</b><small>Bili zikiwekwa zitaonekana hapa.</small></div> :
                <table className="data-table"><thead><tr><th>Student</th><th>Title</th><th>Amount</th><th>Paid</th><th>Status</th></tr></thead>
                  <tbody>{recentPays.map(p=><tr key={p._id}><td><b>{p.student?.user?.firstName} {p.student?.user?.lastName}</b></td><td>{p.title}</td><td>{money(p.amount)}</td><td>{money(p.amountPaid)}</td><td><span className={'status '+p.status}>{p.status}</span></td></tr>)}</tbody></table>}
              </div>
            </div>
            <div className="right-col">
              <div className="card"><div className="card-head"><h3 className="card-title"><CalendarDays size={20} /> Upcoming Events</h3></div>
                {lists.events.slice(-4).reverse().map(e=><div className="event-row" key={e._id}><span><CalendarDays size={18} /></span><div><b>{e.title||e.name}</b><small><Clock3 size={13} /> {String(e.date||e.eventDate||'Tarehe haijawekwa').slice(0,10)}</small></div></div>)}
                {lists.events.length===0 && <p className="muted">Hakuna events bado.</p>}</div>
              <div className="card"><div className="card-head"><h3 className="card-title"><Megaphone size={20} /> Announcements</h3></div>
                {lists.announcements.slice(-3).reverse().map(a=><div className="ann-row" key={a._id}><b>{a.title}</b><p>{a.content||a.message||''}</p></div>)}
                {lists.announcements.length===0 && <p className="muted">Hakuna matangazo bado.</p>}</div>
            </div>
          </div></>}
        {tab==='extras' && <AdminExtras />}
        {tab==='exams' && <ExamsPanel mode="admin" />}
          {tab==='fees' && <><PaymentsPanel mode="admin" /><TransactionsPanel role="admin" /></>}
      {tab==='control' && <ControlNumbersPanel mode="admin" />}
          {MODULES[tab] && tab!=='exams' && tab!=='fees' && <AdminModules tab={tab} lists={lists} onDelete={remove} onEditClass={editClass} onEditPerson={editPerson} />}
        {tab==='register' && <>
          <div className="card"><h3>Sajili Class</h3>
            <form className="admin-form" onSubmit={(e)=>create(e,'classes',['className','classCode'])}>
              <input required placeholder="className mf. Form One A" onChange={(e)=>set('classes_className',e.target.value)} />
              <input required placeholder="classCode mf. F1A" onChange={(e)=>set('classes_classCode',e.target.value)} /><button>Sajili</button></form>
            <p className="muted">Jumla ya madarasa: <b>{lists.classes.length}</b>. Kuyaona, kuyarekebisha au kuyafuta, nenda menu ya Madarasa.</p></div>
          <div className="card"><h3>Sajili Guardian</h3>
            {person('guardians', [{ name:'idType', el:(<select key="id" required defaultValue="" onChange={(e)=>set('guardians_idType',e.target.value)}><option value="" disabled>idType</option><option>National ID</option><option>Passport</option><option>Other</option></select>)}])}
            <p className="muted">Jumla ya guardians: <b>{lists.guardians.length}</b>. Guardian anaonekana pembeni ya mwanafunzi wake kwenye Wanafunzi na Ada & Malipo.</p></div>
          <div className="card"><h3>Sajili Teacher</h3>
            {person('teachers', [{ name:'classes', el: classSelect('teachers') },
              { name:'qualificationTitle', el:<input key="qt" required placeholder="qualificationTitle" onChange={(e)=>set('teachers_qualificationTitle',e.target.value)} /> },
              { name:'qualificationDocument', el:<input key="qd" required placeholder="qualificationDocument" onChange={(e)=>set('teachers_qualificationDocument',e.target.value)} /> }])}
            <p className="muted">Jumla ya walimu: <b>{lists.teachers.length}</b>. Kuwaona, kuwarekebisha au kuwafuta, nenda menu ya Walimu.</p></div>
          <div className="card"><h3>Sajili Student</h3>
            {person('students', [{ name:'classId', el: classSelect('students') },
              { name:'guardian', el:(<select key="g" required defaultValue="" onChange={(e)=>set('students_guardian',e.target.value)}><option value="" disabled>Chagua guardian</option>{lists.guardians.map(g=><option key={g._id} value={g._id}>{g.user?.firstName} {g.user?.lastName}</option>)}</select>) },
              { name:'emergencyContact', el:<input key="ec" required placeholder="emergencyContact" onChange={(e)=>set('students_emergencyContact',e.target.value)} /> },
              { name:'idType', el:(<select key="id" required defaultValue="" onChange={(e)=>set('students_idType',e.target.value)}><option value="" disabled>idType</option><option>National ID</option><option>Passport</option><option>Other</option></select>) }])}
            <p className="muted">Jumla ya wanafunzi: <b>{lists.students.length}</b>. Kuwaona pamoja na guardian wao, kuwarekebisha au kuwafuta, nenda menu ya Wanafunzi.</p></div>
          <div className="card"><h3>Sajili Mfanyakazi (Academic / Accountant / Registrar)</h3>
            {person('staff', [{ name:'role', el:(<select key="r" required defaultValue="" onChange={(e)=>set('staff_role',e.target.value)}><option value="" disabled>Chagua kazi</option><option value="academic">Mkuu wa Taaluma</option><option value="accountant">Mhasibu</option><option value="registrar">Registrar</option></select>)}])}
            <p className="muted">Mfanyakazi anaingia kwa email na password uliyoweka.</p></div>
        </>}
      </main><BottomNav menu={menu} tab={tab} go={setTab} onLogout={() => { logout(); navigate('/login'); }} /></div>);
}










