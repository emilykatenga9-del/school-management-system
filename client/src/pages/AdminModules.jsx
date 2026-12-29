import { useEffect, useState } from 'react';
import { Users, School, ClipboardCheck, FileText, CalendarDays, Wallet, BookOpen, Bus, BedDouble, HeartPulse, Banknote, BarChart3, ShieldCheck, Settings, Search } from 'lucide-react';

export const MODULES = {
  students: ['Wanafunzi', Users, 'Orodha, wasifu, darasa na walezi wa wanafunzi wote.', ['Orodha ya wanafunzi','Wasifu na picha','Kuhamisha darasa','Kadi za wanafunzi (ID)']],
  teachers: ['Walimu', Users, 'Walimu, masomo wanayofundisha na majukumu yao.', ['Orodha ya walimu','Masomo na madarasa','Majukumu (class teacher)','Tathmini ya ufundishaji']],
  classes: ['Madarasa', School, 'Madarasa, mikondo (streams) na walimu wa madarasa.', ['Madarasa na streams','Idadi ya wanafunzi','Class teacher','Ratiba ya darasa']],
  attendance: ['Mahudhurio', ClipboardCheck, 'Mahudhurio ya wanafunzi na walimu kila siku.', ['Mahudhurio ya leo','Waliokosa / waliochelewa','Ripoti ya wiki na mwezi','SMS kwa mzazi']],
  exams: ['Mitihani & Matokeo', FileText, 'Mitihani, alama, nafasi na ripoti za matokeo.', ['Ratiba ya mitihani','Kuingiza alama','Nafasi darasani','Report cards']],
  timetable: ['Ratiba', CalendarDays, 'Ratiba ya masomo kwa kila darasa na mwalimu.', ['Ratiba ya darasa','Ratiba ya mwalimu','Vipindi na mapumziko','Mabadiliko ya ratiba']],
  fees: ['Ada & Malipo', Wallet, 'Ada, malipo, madeni na risiti.', ['Ada kwa darasa','Malipo yaliyofanyika','Wenye madeni','Risiti']],
  library: ['Maktaba', BookOpen, 'Vitabu, kukopa na kurudisha.', ['Orodha ya vitabu','Kukopa / kurudisha','Vitabu vilivyochelewa','Faini']],
  transport: ['Usafiri', Bus, 'Mabasi, njia (routes) na wanafunzi wanaotumia.', ['Mabasi na madereva','Routes na vituo','Wanafunzi kwa basi','Ada ya usafiri']],
  hostel: ['Bweni / Hostel', BedDouble, 'Mabweni, vyumba na wanafunzi wa bweni.', ['Mabweni na vyumba','Wanafunzi wa bweni','Nafasi zilizobaki','Ada ya bweni']],
  health: ['Afya', HeartPulse, 'Kliniki ya shule, magonjwa na ruhusa za matibabu.', ['Wagonjwa wa leo','Historia ya afya','Ruhusa za kwenda hospitali','Chanjo']],
  payroll: ['Mishahara', Banknote, 'Mishahara ya walimu na wafanyakazi.', ['Mshahara wa mwezi','Makato na posho','Payslips','Historia ya malipo']],
  reports: ['Ripoti', BarChart3, 'Ripoti za shule nzima kwa uongozi.', ['Ripoti ya ada','Ripoti ya matokeo','Ripoti ya mahudhurio','Kupakua PDF / Excel']],
  users: ['Watumiaji & Ruhusa', ShieldCheck, 'Akaunti za admin, walimu, wazazi na ruhusa zao.', ['Akaunti zote','Roles (admin/mwalimu/mzazi)','Kubadili password','Kuzuia akaunti']],
  settings: ['Mipangilio', Settings, 'Taarifa za shule na mipangilio ya mfumo.', ['Jina na nembo ya shule','Mwaka na muhula','SMS / email','Backup ya data']],
};

function StudentsPanel({ lists, onDelete, onEditPerson }) {
  const [q, setQ] = useState(''); const [page, setPage] = useState(1);
  const className = (s) => {
    const id = s.classId?._id || s.classId || s.class?._id || s.class;
    return s.classId?.className || s.class?.className || lists.classes.find(c => c._id === id)?.className || '-';
  };
  const guardianName = (s) => {
    const id = s.guardian?._id || s.guardian;
    const g = s.guardian?.user ? s.guardian : lists.guardians.find(x => x._id === id);
    return g?.user ? g.user.firstName + ' ' + g.user.lastName : '-';
  };
  const rows = lists.students.filter(s => JSON.stringify(s).toLowerCase().includes(q.toLowerCase())); const pages = Math.max(Math.ceil(rows.length/25),1); const pageRows = rows.slice((page-1)*25, page*25);
  return (
    <div className="card">
      <div className="card-head"><h3 className="card-title"><Users size={20} /> Wanafunzi</h3><span className="badge">{lists.students.length}</span></div>
      <label className="search-box" style={{marginBottom:14}}><Search size={18} /><input placeholder="Tafuta mwanafunzi, email, darasa..." value={q} onChange={e=>{setQ(e.target.value); setPage(1);}} /></label>
      {rows.length === 0 ? <div className="empty"><Users size={34} /><b>Hakuna mwanafunzi</b><small>Sajili mwanafunzi kwenye menu ya Usajili.</small></div> :
      <table className="data-table"><thead><tr><th>Jina</th><th>Email</th><th>Simu</th><th>Jinsia</th><th>Darasa</th><th>Mlezi</th><th>Vitendo</th></tr></thead>
        <tbody>{pageRows.map(s => <tr key={s._id}>
          <td><b>{s.user?.firstName} {s.user?.lastName}</b></td>
          <td>{s.user?.email || '-'}</td><td>{s.user?.phone || '-'}</td>
          <td>{s.user?.gender || '-'}</td><td>{className(s)}</td><td>{guardianName(s)}</td><td><button onClick={()=>onEditPerson('students',s,{ classId: s.classId?._id||s.classId||s.class?._id||s.class, guardian: s.guardian?._id||s.guardian, emergencyContact: s.emergencyContact, idType: s.idType })}>Edit</button> <button onClick={()=>onDelete('students',s._id,s.user?.firstName)}>Futa</button></td>
        </tr>)}</tbody></table>}<div style={{display:'flex',gap:10,alignItems:'center',marginTop:14}}><button disabled={page<=1} onClick={()=>setPage(page-1)}>Nyuma</button><span>Page {page} / {pages} | Jumla {rows.length}</span><button disabled={page>=pages} onClick={()=>setPage(page+1)}>Mbele</button></div>
    </div>
  );
}


function TeachersPanel({ lists, onDelete, onEditPerson }) {
  const [q, setQ] = useState(''); const [page, setPage] = useState(1);
  const classNames = (t) => {
    const arr = t.classes || [];
    if (!arr.length) return '-';
    return arr.map(c => c?.className || lists.classes.find(x => x._id === (c?._id || c))?.className || '-').join(', ');
  };
  const rows = lists.teachers.filter(t => JSON.stringify(t).toLowerCase().includes(q.toLowerCase())); const pages = Math.max(Math.ceil(rows.length/25),1); const pageRows = rows.slice((page-1)*25, page*25);
  return (
    <div className="card">
      <div className="card-head"><h3 className="card-title"><Users size={20} /> Walimu</h3><span className="badge">{lists.teachers.length}</span></div>
      <label className="search-box" style={{marginBottom:14}}><Search size={18} /><input placeholder="Tafuta mwalimu, email, darasa..." value={q} onChange={e=>{setQ(e.target.value); setPage(1);}} /></label>
      {rows.length === 0 ? <div className="empty"><Users size={34} /><b>Hakuna mwalimu</b><small>Sajili mwalimu kwenye menu ya Usajili.</small></div> :
      <table className="data-table"><thead><tr><th>Jina</th><th>Email</th><th>Simu</th><th>Jinsia</th><th>Sifa</th><th>Madarasa</th><th>Vitendo</th></tr></thead>
        <tbody>{pageRows.map(t => <tr key={t._id}>
          <td><b>{t.user?.firstName} {t.user?.lastName}</b></td>
          <td>{t.user?.email || '-'}</td><td>{t.user?.phone || '-'}</td>
          <td>{t.user?.gender || '-'}</td><td>{t.qualificationTitle || '-'}</td><td>{classNames(t)}</td><td><button onClick={()=>onEditPerson('teachers',t,{ classes: (t.classes||[]).map(x=>x?._id||x) })}>Edit</button> <button onClick={()=>onDelete('teachers',t._id,t.user?.firstName)}>Futa</button></td>
        </tr>)}</tbody></table>}<div style={{display:'flex',gap:10,alignItems:'center',marginTop:14}}><button disabled={page<=1} onClick={()=>setPage(page-1)}>Nyuma</button><span>Page {page} / {pages} | Jumla {rows.length}</span><button disabled={page>=pages} onClick={()=>setPage(page+1)}>Mbele</button></div>
    </div>
  );
}


function ClassesPanel({ lists, onDelete, onEditClass }) {
  const [q, setQ] = useState(''); const [page, setPage] = useState(1);
  const studentCount = (c) => lists.students.filter(st => (st.classId?._id || st.classId || st.class?._id || st.class) === c._id).length;
  const teacherNames = (c) => {
    const ts = lists.teachers.filter(t => (t.classes || []).some(x => (x?._id || x) === c._id));
    return ts.length ? ts.map(t => t.user?.firstName + ' ' + t.user?.lastName).join(', ') : '-';
  };
  const rows = lists.classes.filter(c => JSON.stringify(c).toLowerCase().includes(q.toLowerCase())); const pages = Math.max(Math.ceil(rows.length/25),1); const pageRows = rows.slice((page-1)*25, page*25);
  return (
    <div className="card">
      <div className="card-head"><h3 className="card-title"><School size={20} /> Madarasa</h3><span className="badge">{lists.classes.length}</span></div>
      <label className="search-box" style={{marginBottom:14}}><Search size={18} /><input placeholder="Tafuta darasa au code..." value={q} onChange={e=>{setQ(e.target.value); setPage(1);}} /></label>
      {rows.length === 0 ? <div className="empty"><School size={34} /><b>Hakuna darasa</b><small>Sajili darasa kwenye menu ya Usajili.</small></div> :
      <table className="data-table"><thead><tr><th>Darasa</th><th>Code</th><th>Wanafunzi</th><th>Walimu</th><th>Vitendo</th></tr></thead>
        <tbody>{pageRows.map(c => <tr key={c._id}>
          <td><b>{c.className}</b></td><td>{c.classCode || '-'}</td>
          <td>{studentCount(c)}</td><td>{teacherNames(c)}</td><td><button onClick={()=>onEditClass(c)}>Edit</button> <button onClick={()=>onDelete('classes',c._id,c.className)}>Futa</button></td>
        </tr>)}</tbody></table>}<div style={{display:'flex',gap:10,alignItems:'center',marginTop:14}}><button disabled={page<=1} onClick={()=>setPage(page-1)}>Nyuma</button><span>Page {page} / {pages} | Jumla {rows.length}</span><button disabled={page>=pages} onClick={()=>setPage(page+1)}>Mbele</button></div>
    </div>
  );
}


const ATT_BASE = (import.meta.env.VITE_API_URL || 'http://localhost:5000') + '/api/admin';
const attHeaders = () => ({ 'Content-Type': 'application/json', Authorization: 'Bearer ' + localStorage.getItem('adminToken') });
const STATUS_LABEL = { present: 'Yupo', absent: 'Hayupo', late: 'Amechelewa', excused: 'Ruhusa' };

ï»¿function AttendancePanel({ lists }) {
  const [classId, setClassId] = useState('');
  const [teacher, setTeacher] = useState('');
  const [date, setDate] = useState(new Date().toISOString().slice(0, 10));
  const [marks, setMarks] = useState({});
  const [q, setQ] = useState('');
  const [msg, setMsg] = useState('');
  const [saved, setSaved] = useState(false);
  const [savedRecords, setSavedRecords] = useState([]);
  const [reasons, setReasons] = useState({});
  const [history, setHistory] = useState([]);
  const [todayAll, setTodayAll] = useState([]);
  const classOf = (st) => st.classId?._id || st.classId || st.class?._id || st.class;
  const students = lists.students.filter(st => classOf(st) === classId);
  const rows = students.filter(st => JSON.stringify(st).toLowerCase().includes(q.toLowerCase()));
  const guardianInfo = (st) => {
    const id = st.guardian?._id || st.guardian;
    const g = lists.guardians.find(x => x._id === id) || (st.guardian?.user ? st.guardian : null);
    if (!g?.user) return { name: '-', phone: '' };
    return { name: g.user.firstName + ' ' + g.user.lastName, phone: g.user.contactInfo?.phone || g.user.phone || g.phone || '' };
  };
  useEffect(() => {
    if (!classId) return;
    const t = lists.teachers.find(x => (x.classes || []).some(c => (c?._id || c) === classId));
    if (t) setTeacher(t._id);
    setMsg('Inapakia mahudhurio ya tarehe hii...');
    fetch(ATT_BASE + '/attendance?classId=' + classId + '&date=' + date, { headers: attHeaders() })
      .then(r => r.json()).then(d => {
        const m = {};
        (d.data || []).forEach(a => { m[a.student?._id || a.student] = a.status; });
        setMarks(m); setSaved((d.data || []).length > 0); setSavedRecords(d.data || []);
        const r = {}; (d.data || []).forEach(a => { r[a.student?._id || a.student] = a.note || ''; }); setReasons(r);
        setMsg((d.data || []).length ? 'Mahudhurio ya tarehe hii tayari yamechukuliwa. Unaweza kuyabadili na kuhifadhi tena.' : '');
      }).catch(() => setMsg('Imeshindwa kupakia. Angalia kama api inawaka.'));
  }, [classId, date]);
  const save = async () => {
    if (!classId) return setMsg('Chagua darasa kwanza.');
    if (!teacher) return setMsg('Chagua mwalimu aliyechukua mahudhurio.');
    if (!students.length) return setMsg('Darasa hili halina wanafunzi.');
    setMsg('Inahifadhi...');
    try {
      const records = students.map(st => ({ student: st._id, status: marks[st._id] || 'present' }));
      const res = await fetch(ATT_BASE + '/attendance/bulk', { method: 'POST', headers: attHeaders(), body: JSON.stringify({ classId, teacher, date, records }) });
      const data = await res.json();
      if (!res.ok) return setMsg('Error: ' + (data.message || res.status));
      setSaved(true);
      const fresh = await (await fetch(ATT_BASE + '/attendance?classId=' + classId + '&date=' + date, { headers: attHeaders() })).json();
      setSavedRecords(fresh.data || []);
      setMsg('Mahudhurio yamehifadhiwa: wanafunzi ' + records.length + ' wa ' + (lists.classes.find(c => c._id === classId)?.className || '') + ', tarehe ' + date);
    } catch { setMsg('Imeshindwa kuunganika na api. Hakikisha api inawaka kwenye port 5000.'); }
  };
  const count = (st) => students.filter(x => (marks[x._id] || 'present') === st).length;
  useEffect(() => {
    if (!classId) { setHistory([]); return; }
    fetch(ATT_BASE + '/attendance?classId=' + classId, { headers: attHeaders() })
      .then(r => r.json()).then(d => setHistory(d.data || [])).catch(() => {});
  }, [classId, savedRecords]);
  useEffect(() => {
    fetch(ATT_BASE + '/attendance?date=' + date, { headers: attHeaders() })
      .then(r => r.json()).then(d => setTodayAll(d.data || [])).catch(() => {});
  }, [date, savedRecords]);
  const classSummary = lists.classes.map(c => {
    const total = lists.students.filter(st => classOf(st) === c._id).length;
    const recs = todayAll.filter(a => (a.class?._id || a.class) === c._id);
    return { ...c, total, marked: recs.length, absent: recs.filter(a => a.status === 'absent').length };
  });
  const statsOf = (st) => {
    const mine = history.filter(a => (a.student?._id || a.student) === st._id);
    const absent = mine.filter(a => a.status === 'absent').length;
    const attended = mine.filter(a => a.status === 'present' || a.status === 'late').length;
    const pct = mine.length ? Math.round(attended / mine.length * 100) : null;
    return { total: mine.length, absent, pct };
  };
  const OPTS = [['present','Yupo','#16a34a'],['absent','Hayupo','#dc2626'],['late','Amechelewa','#d97706'],['excused','Ruhusa','#2563eb']];
  return (
    <div className="card">
      <div className="card-head"><div><h3 className="card-title"><ClipboardCheck size={20} /> Mahudhurio</h3>
      <small className="muted">Chagua darasa na tarehe, weka hali ya kila mwanafunzi, hifadhi mara moja</small></div>
      <span className="badge">{students.length} wanafunzi</span></div>
      <form className="admin-form" onSubmit={e => e.preventDefault()}>
        <select required value={classId} onChange={e => { setClassId(e.target.value); setMarks({}); }}>
          <option value="" disabled>Chagua darasa</option>
          {lists.classes.map(c => <option key={c._id} value={c._id}>{c.className} ({lists.students.filter(st => classOf(st) === c._id).length})</option>)}
        </select>
        <select required value={teacher} onChange={e => setTeacher(e.target.value)}>
          <option value="" disabled>Chagua mwalimu</option>
          {lists.teachers.map(t => <option key={t._id} value={t._id}>{t.user?.firstName} {t.user?.lastName}</option>)}
        </select>
        <input type="date" value={date} onChange={e => setDate(e.target.value)} />
        <input placeholder="Tafuta mwanafunzi..." value={q} onChange={e => setQ(e.target.value)} />
      </form>
      {msg && <p style={{margin:'12px 0',fontWeight:600}}>{msg}</p>}
      <div style={{margin:'16px 0'}}>
        <h4>Muhtasari wa {date}: madarasa {classSummary.filter(c => c.total && c.marked >= c.total).length}/{classSummary.filter(c => c.total).length} yamekamilisha, wasiokuwepo shule nzima {todayAll.filter(a => a.status === 'absent').length}</h4>
        <table className="data-table"><thead><tr><th>Darasa</th><th>Wanafunzi</th><th>Wamechukuliwa</th><th>Hawapo</th><th>Hali</th></tr></thead>
        <tbody>{classSummary.map(c => <tr key={c._id} onClick={() => { setClassId(c._id); setMarks({}); }} style={{cursor:'pointer', background: classId === c._id ? '#f0fdf4' : 'transparent'}}>
          <td><b>{c.className}</b></td><td>{c.total}</td><td>{c.marked}</td><td>{c.absent}</td>
          <td>{!c.total ? <span className="muted">Hakuna wanafunzi</span> :
            c.marked >= c.total ? <b style={{color:'#16a34a'}}>Imekamilika</b> :
            c.marked > 0 ? <b style={{color:'#d97706'}}>Imepungua</b> :
            <b style={{color:'#dc2626'}}>Haijachukuliwa</b>}</td>
        </tr>)}</tbody></table>
        <small className="muted">Bonyeza darasa kulichagua.</small>
      </div>
      {!classId ? <div className="empty"><ClipboardCheck size={34} /><b>Chagua darasa</b><small>Wanafunzi wa darasa hilo wataonekana hapa.</small></div> :
      students.length === 0 ? <div className="empty"><ClipboardCheck size={34} /><b>Hakuna wanafunzi</b><small>Darasa hili halina mwanafunzi. Angalia kama wanafunzi wamesajiliwa kwenye darasa hili.</small></div> : <>
        <div style={{display:'flex',gap:10,flexWrap:'wrap',margin:'14px 0'}}>
          {OPTS.map(([k,label,color]) => <span key={k} style={{padding:'8px 14px',borderRadius:99,color:'#fff',fontWeight:700,background:color}}>{label}: {count(k)}</span>)}
          <button onClick={() => { const m = {}; students.forEach(st => m[st._id] = 'present'); setMarks(m); }}>Wote Yupo</button>
        </div>
        <table className="data-table"><thead><tr><th>#</th><th>Mwanafunzi</th><th>Mzazi / Mawasiliano</th><th>Mahudhurio</th><th>Hali</th></tr></thead>
          <tbody>{rows.map((st,i) => <tr key={st._id}><td>{i + 1}</td>
            <td><b>{st.user?.firstName} {st.user?.lastName}</b></td><td>{(() => { const g = guardianInfo(st); return <><b>{g.name}</b>{g.phone ? <><br /><a href={'tel:' + g.phone}>{g.phone}</a></> : <><br /><small className="muted">Hakuna simu</small></>}</>; })()}</td>
            <td>{(() => { const s = statsOf(st); if (!s.total) return <small className="muted">Bado hakuna</small>;
              const danger = s.pct < 90 && s.total >= 5;
              return <><b style={{color: danger ? '#dc2626' : '#16a34a'}}>{s.pct}%</b>{danger ? ' ?' : ''}<br /><small className="muted">Amekosa siku {s.absent} / {s.total}</small></>; })()}</td>
            <td><div style={{display:'flex',gap:6,flexWrap:'wrap'}}>{OPTS.map(([k,label,color]) =>
              <button key={k} onClick={() => setMarks(m => ({ ...m, [st._id]: k }))}
                style={{padding:'7px 12px',borderRadius:99,cursor:'pointer',fontWeight:600,border:'1px solid ' + color,
                background: (marks[st._id] || 'present') === k ? color : 'transparent',
                color: (marks[st._id] || 'present') === k ? '#fff' : color}}>{label}</button>)}</div></td>
          </tr>)}</tbody></table>
        <button className="upload-btn" style={{marginTop:16}} onClick={save}>{saved ? 'Hifadhi Mabadiliko' : 'Hifadhi Mahudhurio'}</button>
        {saved && students.some(st => marks[st._id] === 'absent') && (
          <div style={{marginTop:24}}>
            <h4>Wasiokuwepo leo: wafuatilie wazazi</h4>
            <table className="data-table"><thead><tr><th>Mwanafunzi</th><th>Mzazi</th><th>Mawasiliano</th><th>Sababu aliyosema mzazi</th><th></th></tr></thead>
            <tbody>{students.filter(st => marks[st._id] === 'absent').map(st => {
              const g = guardianInfo(st);
              const wa = g.phone.replace(/\D/g, '').replace(/^0/, '255');
              const rec = savedRecords.find(a => (a.student?._id || a.student) === st._id);
              return <tr key={st._id}>
                <td><b>{st.user?.firstName} {st.user?.lastName}</b></td>
                <td>{g.name}</td>
                <td>{g.phone ? <div style={{display:'flex',gap:6}}>
                  <a href={'tel:' + g.phone}><button>Kupiga</button></a>
                  <a target="_blank" rel="noreferrer" href={'https://wa.me/' + wa + '?text=' + encodeURIComponent('Habari ' + g.name + ', mtoto wako ' + st.user?.firstName + ' ' + st.user?.lastName + ' hajaonekana shuleni leo ' + date + '. Tafadhali tujulishe sababu. Asante.')}><button>WhatsApp</button></a>
                </div> : <small className="muted">Hakuna simu</small>}</td>
                <td><input placeholder="Mfano: anaumwa, atarudi kesho" value={reasons[st._id] || ''} onChange={e => setReasons(r => ({ ...r, [st._id]: e.target.value }))} /></td>
                <td><button disabled={!rec} onClick={async () => {
                  const res = await fetch(ATT_BASE + '/attendance/' + rec._id, { method: 'PATCH', headers: attHeaders(), body: JSON.stringify({ note: reasons[st._id] || '' }) });
                  setMsg(res.ok ? 'Sababu imehifadhiwa kwa ' + st.user?.firstName : 'Imeshindwa kuhifadhi sababu');
                }}>Hifadhi Sababu</button></td>
              </tr>;
            })}</tbody></table>
          </div>
        )}
      </>}
    </div>
  );
}

ï»¿function TimetablePanel({ lists }) {
  const [lessons, setLessons] = useState([]);
  const [date, setDate] = useState(new Date().toISOString().slice(0, 10));
  const [filterTeacher, setFilterTeacher] = useState('');
  const [filterStatus, setFilterStatus] = useState('');
  const [msg, setMsg] = useState('');
  const load = () => {
    fetch(ATT_BASE + '/lessons?date=' + date, { headers: attHeaders() }).then(r => r.json())
      .then(d => setLessons(d.data || [])).catch(() => setMsg('Imeshindwa kupakia ripoti.'));
  };
  useEffect(load, [date]);
  const rows = lessons.filter(l =>
    (!filterTeacher || (l.teacher?._id || l.teacher) === filterTeacher) &&
    (!filterStatus || (l.reportStatus || 'submitted') === filterStatus));
  const reportedIds = [...new Set(lessons.map(l => l.teacher?._id || l.teacher))];
  const notReported = lists.teachers.filter(t => !reportedIds.includes(t._id));
  const act = async (l, action) => {
    let body = {};
    if (action === 'return') {
      const note = prompt('Sababu ya kurudisha ripoti ya ' + (l.teacher?.user?.firstName || '') + ':');
      if (note === null) return;
      body = { reviewNote: note };
    }
    if (action === 'delete' && !confirm('Futa ripoti hii kabisa?')) return;
    const res = await fetch(ATT_BASE + '/lessons/' + l._id + (action === 'delete' ? '' : '/' + action),
      { method: action === 'delete' ? 'DELETE' : 'PATCH', headers: attHeaders(), body: JSON.stringify(body) });
    const d = await res.json().catch(() => ({}));
    setMsg(res.ok ? (d.message || 'Imefanyika') : 'Error: ' + (d.message || res.status));
    load();
  };
  const STATUS = { submitted: ['Inasubiri', '#d97706'], approved: ['Imekubaliwa', '#16a34a'], returned: ['Imerudishwa', '#dc2626'] };
  const fmt = (d) => new Date(d).toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' });
  return (
    <div className="card">
      <div className="card-head"><div><h3 className="card-title"><CalendarDays size={20} /> Teachers Report</h3>
      <small className="muted">Mwalimu anaripoti alichofundisha, unakubali au unarudisha</small></div>
      <span className="badge">{lessons.length} ripoti</span></div>
      <form className="admin-form" onSubmit={e => e.preventDefault()} style={{margin:'12px 0'}}>
        <input type="date" value={date} onChange={e => setDate(e.target.value)} />
        <select value={filterTeacher} onChange={e => setFilterTeacher(e.target.value)}>
          <option value="">Walimu wote</option>
          {lists.teachers.map(t => <option key={t._id} value={t._id}>{t.user?.firstName} {t.user?.lastName}</option>)}
        </select>
        <select value={filterStatus} onChange={e => setFilterStatus(e.target.value)}>
          <option value="">Hali zote</option>
          <option value="submitted">Zinasubiri</option>
          <option value="approved">Zimekubaliwa</option>
          <option value="returned">Zimerudishwa</option>
        </select>
      </form>
      <div style={{display:'flex',gap:10,flexWrap:'wrap',margin:'12px 0'}}>
        <span style={{padding:'8px 14px',borderRadius:99,color:'#fff',fontWeight:700,background:'#16a34a'}}>Wamereporti: {reportedIds.length}/{lists.teachers.length}</span>
        <span style={{padding:'8px 14px',borderRadius:99,color:'#fff',fontWeight:700,background:'#d97706'}}>Zinasubiri: {lessons.filter(l => (l.reportStatus || 'submitted') === 'submitted').length}</span>
        <span style={{padding:'8px 14px',borderRadius:99,color:'#fff',fontWeight:700,background:'#dc2626'}}>Hawajareporti: {notReported.length}</span>
      </div>
      {notReported.length > 0 && <p><b>Hawajareporti leo:</b> {notReported.map(t => (t.user?.firstName || '') + ' ' + (t.user?.lastName || '')).join(', ')}</p>}
      {msg && <p style={{fontWeight:600}}>{msg}</p>}
      {rows.length === 0 ? <div className="empty"><CalendarDays size={34} /><b>Hakuna ripoti tarehe hii</b><small>Mwalimu akiripoti kipindi alichofundisha, kitaonekana hapa.</small></div> :
      <table className="data-table"><thead><tr><th>Saa</th><th>Mwalimu</th><th>Somo / Mada</th><th>Darasa</th><th>Dakika</th><th>Hali</th><th>Hatua</th></tr></thead>
        <tbody>{rows.map(l => { const [label, color] = STATUS[l.reportStatus || 'submitted'] || STATUS.submitted; return <tr key={l._id}>
          <td>{fmt(l.scheduledAt)}</td>
          <td><b>{l.teacher?.user?.firstName} {l.teacher?.user?.lastName}</b></td>
          <td><b>{l.subject}</b><br />{l.title}{l.teacherNotes ? <><br /><small className="muted">{l.teacherNotes}</small></> : null}
            {l.reviewNote ? <><br /><small style={{color:'#dc2626'}}>Sababu: {l.reviewNote}</small></> : null}</td>
          <td>{l.class?.className || '-'}</td><td>{l.durationMinutes}</td>
          <td><b style={{color}}>{label}</b></td>
          <td><div style={{display:'flex',gap:6,flexWrap:'wrap'}}>
            {l.reportStatus !== 'approved' && <button onClick={() => act(l, 'approve')}>Kubali</button>}
            {l.reportStatus !== 'returned' && <button onClick={() => act(l, 'return')}>Rudisha</button>}
            <button onClick={() => act(l, 'delete')}>Futa</button>
          </div></td>
        </tr>; })}</tbody></table>}
    </div>
  );
}

export default function AdminModules({ tab, lists, onDelete, onEditClass, onEditPerson }) {
  if (tab === 'students') return <StudentsPanel lists={lists} onDelete={onDelete} onEditPerson={onEditPerson} />;
  if (tab === 'teachers') return <TeachersPanel lists={lists} onDelete={onDelete} onEditPerson={onEditPerson} />;
  if (tab === 'classes') return <ClassesPanel lists={lists} onDelete={onDelete} onEditClass={onEditClass} />;
  if (tab === 'attendance') return <AttendancePanel lists={lists} />;
  if (tab === 'timetable') return <TimetablePanel lists={lists} />;
  const m = MODULES[tab];
  if (!m) return null;
  const [title, Icon, desc, features] = m;
  const counts = { students: lists.students.length, teachers: lists.teachers.length, classes: lists.classes.length, fees: lists.payments.length };
  return (
    <div className="card">
      <div className="card-head"><h3 className="card-title"><Icon size={20} /> {title}</h3>
      {counts[tab] !== undefined && <span className="badge">{counts[tab]}</span>}</div>
      <p className="muted">{desc}</p>
      <div className="module-grid">
        {features.map(f => <div className="module-box" key={f}><b>{f}</b><span>Inakuja: tutaiunganisha na api</span></div>)}
      </div>
    </div>
  );
}


