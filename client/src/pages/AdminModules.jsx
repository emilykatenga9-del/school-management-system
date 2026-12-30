import { useEffect, useState } from 'react';
import { Users, School, ClipboardCheck, FileText, CalendarDays, Wallet, BookOpen, Bus, BedDouble, HeartPulse, Banknote, BarChart3, ShieldCheck, Settings, Search } from 'lucide-react';

export const MODULES = {
  students: ['Students', Users, 'List, profiles, class and guardians of all students.', ['Student list','Profiles and photos','Transfer class','Student ID cards']],
  teachers: ['Teachers', Users, 'Teachers, masomo wanayofundisha na majukumu yao.', ['Teacher list','Subjects and classes','Responsibilities (class teacher)','Teaching evaluation']],
  classes: ['Classes', School, 'Classes, mikondo (streams) na walimu wa madarasa.', ['Classes na streams','Number of students','Class teacher','Class timetable']],
  attendance: ['Attendance', ClipboardCheck, 'Attendance ya wanafunzi na walimu kila siku.', ['Attendance ya leo','Absent / late','Reports ya wiki na mwezi','SMS to parent']],
  exams: ['Exams & Results', FileText, 'Exams, marks, positions and result reports.', ['Exam timetable','Enter marks','Class position','Report cards']],
  timetable: ['Timetable', CalendarDays, 'Timetable ya masomo kwa kila darasa na mwalimu.', ['Class timetable','Timetable ya mwalimu','Periods and breaks','Timetable changes']],
  fees: ['Fees & Payments', Wallet, 'Fees, payments, debts and receipts.', ['Fees by class','Payments made','With debts','Receipts']],
  library: ['Library', BookOpen, 'Vitabu, kukopa na kurudisha.', ['Orodha ya vitabu','Kukopa / kurudisha','Vitabu vilivyochelewa','Faini']],
  transport: ['Transport', Bus, 'Buses, routes and students who use them.', ['Buses and drivers','Routes and stops','Students kwa basi','Transport fee']],
  hostel: ['Hostel', BedDouble, 'Dormitories, rooms and boarding students.', ['Dormitories and rooms','Students wa bweni','Remaining spaces','Boarding fee']],
  health: ['Health', HeartPulse, 'School clinic, illnesses and medical leave.', ['Sick today','Health history','Hospital leave permits','Vaccination']],
  payroll: ['Payroll', Banknote, 'Payroll ya walimu na wafanyakazi.', ['Monthly salary','Deductions and allowances','Payslips','Payment history']],
  reports: ['Reports', BarChart3, 'Reports za shule nzima kwa uongozi.', ['Reports ya ada','Reports ya matokeo','Reports ya mahudhurio','Download PDF / Excel']],
  users: ['Users & Permissions', ShieldCheck, 'Accounts for admin, teachers, parents and their permissions.', ['All accounts','Roles (admin/teacher/parent)','Change password','Block account']],
  settings: ['Settings', Settings, 'School information and system settings.', ['School name and logo','Year and term','SMS / email','Data backup']],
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
      <div className="card-head"><h3 className="card-title"><Users size={20} /> Students</h3><span className="badge">{lists.students.length}</span></div>
      <label className="search-box" style={{marginBottom:14}}><Search size={18} /><input placeholder="Tafuta mwanafunzi, email, darasa..." value={q} onChange={e=>{setQ(e.target.value); setPage(1);}} /></label>
      {rows.length === 0 ? <div className="empty"><Users size={34} /><b>Hakuna mwanafunzi</b><small>Sajili mwanafunzi kwenye menu ya Registration.</small></div> :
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
      <div className="card-head"><h3 className="card-title"><Users size={20} /> Teachers</h3><span className="badge">{lists.teachers.length}</span></div>
      <label className="search-box" style={{marginBottom:14}}><Search size={18} /><input placeholder="Tafuta mwalimu, email, darasa..." value={q} onChange={e=>{setQ(e.target.value); setPage(1);}} /></label>
      {rows.length === 0 ? <div className="empty"><Users size={34} /><b>Hakuna mwalimu</b><small>Sajili mwalimu kwenye menu ya Registration.</small></div> :
      <table className="data-table"><thead><tr><th>Jina</th><th>Email</th><th>Simu</th><th>Jinsia</th><th>Sifa</th><th>Classes</th><th>Vitendo</th></tr></thead>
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
      <div className="card-head"><h3 className="card-title"><School size={20} /> Classes</h3><span className="badge">{lists.classes.length}</span></div>
      <label className="search-box" style={{marginBottom:14}}><Search size={18} /><input placeholder="Tafuta darasa au code..." value={q} onChange={e=>{setQ(e.target.value); setPage(1);}} /></label>
      {rows.length === 0 ? <div className="empty"><School size={34} /><b>Hakuna darasa</b><small>Sajili darasa kwenye menu ya Registration.</small></div> :
      <table className="data-table"><thead><tr><th>Darasa</th><th>Code</th><th>Students</th><th>Teachers</th><th>Vitendo</th></tr></thead>
        <tbody>{pageRows.map(c => <tr key={c._id}>
          <td><b>{c.className}</b></td><td>{c.classCode || '-'}</td>
          <td>{studentCount(c)}</td><td>{teacherNames(c)}</td><td><button onClick={()=>onEditClass(c)}>Edit</button> <button onClick={()=>onDelete('classes',c._id,c.className)}>Futa</button></td>
        </tr>)}</tbody></table>}<div style={{display:'flex',gap:10,alignItems:'center',marginTop:14}}><button disabled={page<=1} onClick={()=>setPage(page-1)}>Nyuma</button><span>Page {page} / {pages} | Jumla {rows.length}</span><button disabled={page>=pages} onClick={()=>setPage(page+1)}>Mbele</button></div>
    </div>
  );
}

const ATT_BASE = (import.meta.env.VITE_API_URL || 'http://localhost:5000/api').replace(/\/$/, '') + '/admin';
const attHeaders = () => ({ 'Content-Type': 'application/json', Authorization: 'Bearer ' + localStorage.getItem('adminToken') });
const STATUS_LABEL = { present: 'Yupo', absent: 'Hayupo', late: 'Amechelewa', excused: 'Ruhusa' };

function AttendancePanel({ lists }) {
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
        setMsg((d.data || []).length ? 'Attendance ya tarehe hii tayari yamechukuliwa. Unaweza kuyabadili na kuhifadhi tena.' : '');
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
      setMsg('Attendance yamehifadhiwa: wanafunzi ' + records.length + ' wa ' + (lists.classes.find(c => c._id === classId)?.className || '') + ', tarehe ' + date);
    } catch { setMsg('Imeshindwa kuunganika na api.'); }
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
      <div className="card-head"><div><h3 className="card-title"><ClipboardCheck size={20} /> Attendance</h3>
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
        <table className="data-table"><thead><tr><th>Darasa</th><th>Students</th><th>Wamechukuliwa</th><th>Hawapo</th><th>Hali</th></tr></thead>
        <tbody>{classSummary.map(c => <tr key={c._id} onClick={() => { setClassId(c._id); setMarks({}); }} style={{cursor:'pointer', background: classId === c._id ? '#f0fdf4' : 'transparent'}}>
          <td><b>{c.className}</b></td><td>{c.total}</td><td>{c.marked}</td><td>{c.absent}</td>
          <td>{!c.total ? <span className="muted">Hakuna wanafunzi</span> :
            c.marked >= c.total ? <b style={{color:'#16a34a'}}>Imekamilika</b> :
            c.marked > 0 ? <b style={{color:'#d97706'}}>Imepungua</b> :
            <b style={{color:'#dc2626'}}>Haijachukuliwa</b>}</td>
        </tr>)}</tbody></table>
        <small className="muted">Bonyeza darasa kulichagua.</small>
      </div>
      {!classId ? <div className="empty"><ClipboardCheck size={34} /><b>Chagua darasa</b><small>Students wa darasa hilo wataonekana hapa.</small></div> :
      students.length === 0 ? <div className="empty"><ClipboardCheck size={34} /><b>Hakuna wanafunzi</b><small>Darasa hili halina mwanafunzi.</small></div> : <>
        <div style={{display:'flex',gap:10,flexWrap:'wrap',margin:'14px 0'}}>
          {OPTS.map(([k,label,color]) => <span key={k} style={{padding:'8px 14px',borderRadius:99,color:'#fff',fontWeight:700,background:color}}>{label}: {count(k)}</span>)}
          <button onClick={() => { const m = {}; students.forEach(st => m[st._id] = 'present'); setMarks(m); }}>Wote Yupo</button>
        </div>
        <table className="data-table"><thead><tr><th>#</th><th>Mwanafunzi</th><th>Mzazi / Mawasiliano</th><th>Attendance</th><th>Hali</th></tr></thead>
          <tbody>{rows.map((st,i) => <tr key={st._id}><td>{i + 1}</td>
            <td><b>{st.user?.firstName} {st.user?.lastName}</b></td><td>{(() => { const g = guardianInfo(st); return <><b>{g.name}</b>{g.phone ? <><br /><a href={'tel:' + g.phone}>{g.phone}</a></> : <><br /><small className="muted">Hakuna simu</small></>}</>; })()}</td>
            <td>{(() => { const s = statsOf(st); if (!s.total) return <small className="muted">Bado hakuna</small>;
              const danger = s.pct < 90 && s.total >= 5;
              return <><b style={{color: danger ? '#dc2626' : '#16a34a'}}>{s.pct}%</b>{danger ? ' !' : ''}<br /><small className="muted">Amekosa siku {s.absent} / {s.total}</small></>; })()}</td>
            <td><div style={{display:'flex',gap:6,flexWrap:'wrap'}}>{OPTS.map(([k,label,color]) =>
              <button key={k} onClick={() => setMarks(m => ({ ...m, [st._id]: k }))}
                style={{padding:'7px 12px',borderRadius:99,cursor:'pointer',fontWeight:600,border:'1px solid ' + color,
                background: (marks[st._id] || 'present') === k ? color : 'transparent',
                color: (marks[st._id] || 'present') === k ? '#fff' : color}}>{label}</button>)}</div></td>
          </tr>)}</tbody></table>
        <button className="upload-btn" style={{marginTop:16}} onClick={save}>{saved ? 'Hifadhi Mabadiliko' : 'Hifadhi Attendance'}</button>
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

function TimetablePanel({ lists }) {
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
          <option value="">Teachers wote</option>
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
