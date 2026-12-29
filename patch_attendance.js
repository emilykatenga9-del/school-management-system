const fs = require('fs');
const path = 'client/src/pages/AdminModules.jsx';
let s = fs.readFileSync(path, 'utf8');
s = s.replace("import { useState } from 'react';", "import { useEffect, useState } from 'react';");
const panel = `
const ATT_BASE = 'http://localhost:5000/api/admin';
const attHeaders = () => ({ 'Content-Type': 'application/json', Authorization: 'Bearer ' + localStorage.getItem('adminToken') });
const STATUS_LABEL = { present: 'Yupo', absent: 'Hayupo', late: 'Amechelewa', excused: 'Ruhusa' };

function AttendancePanel({ lists }) {
  const [classId, setClassId] = useState('');
  const [teacher, setTeacher] = useState('');
  const [date, setDate] = useState(new Date().toISOString().slice(0, 10));
  const [marks, setMarks] = useState({});
  const [msg, setMsg] = useState('');
  const students = lists.students.filter(st => (st.classId?._id || st.classId || st.class?._id || st.class) === classId);

  useEffect(() => {
    if (!classId) return;
    fetch(ATT_BASE + '/attendance?classId=' + classId + '&date=' + date, { headers: attHeaders() })
      .then(r => r.json()).then(d => {
        const m = {};
        (d.data || []).forEach(a => { m[a.student?._id || a.student] = a.status; });
        setMarks(m);
        if ((d.data || []).length) setMsg('Mahudhurio ya tarehe hii tayari yapo, unaweza kuyabadili.');
      }).catch(() => {});
  }, [classId, date]);

  const save = async () => {
    if (!classId || !teacher) return setMsg('Chagua darasa na mwalimu kwanza.');
    if (!students.length) return setMsg('Darasa hili halina wanafunzi.');
    setMsg('Inahifadhi...');
    const records = students.map(st => ({ student: st._id, status: marks[st._id] || 'present' }));
    const res = await fetch(ATT_BASE + '/attendance/bulk', { method: 'POST', headers: attHeaders(), body: JSON.stringify({ classId, teacher, date, records }) });
    const data = await res.json();
    setMsg(res.ok ? 'Mahudhurio yamehifadhiwa: wanafunzi ' + records.length : 'Error: ' + (data.message || res.status));
  };
  const count = (st) => students.filter(x => (marks[x._id] || 'present') === st).length;

  return (
    <div className="card">
      <div className="card-head"><h3 className="card-title"><ClipboardCheck size={20} /> Mahudhurio</h3><span className="badge">{students.length}</span></div>
      <form className="admin-form" onSubmit={e => e.preventDefault()}>
        <select required value={classId} onChange={e => { setClassId(e.target.value); setMsg(''); }}>
          <option value="" disabled>Chagua darasa</option>
          {lists.classes.map(c => <option key={c._id} value={c._id}>{c.className}</option>)}
        </select>
        <select required value={teacher} onChange={e => setTeacher(e.target.value)}>
          <option value="" disabled>Chagua mwalimu</option>
          {lists.teachers.map(t => <option key={t._id} value={t._id}>{t.user?.firstName} {t.user?.lastName}</option>)}
        </select>
        <input type="date" value={date} onChange={e => setDate(e.target.value)} />
      </form>
      {msg && <p className="muted" style={{margin:'10px 0'}}>{msg}</p>}
      {!classId ? <div className="empty"><ClipboardCheck size={34} /><b>Chagua darasa</b><small>Wanafunzi wa darasa hilo wataonekana hapa.</small></div> :
      students.length === 0 ? <div className="empty"><ClipboardCheck size={34} /><b>Hakuna wanafunzi</b><small>Darasa hili halina mwanafunzi aliyesajiliwa.</small></div> : <>
        <p className="muted">Yupo: {count('present')} | Hayupo: {count('absent')} | Amechelewa: {count('late')} | Ruhusa: {count('excused')}</p>
        <table className="data-table"><thead><tr><th>Mwanafunzi</th><th>Hali</th></tr></thead>
          <tbody>{students.map(st => <tr key={st._id}>
            <td><b>{st.user?.firstName} {st.user?.lastName}</b></td>
            <td><select value={marks[st._id] || 'present'} onChange={e => setMarks(m => ({ ...m, [st._id]: e.target.value }))}>
              {Object.keys(STATUS_LABEL).map(k => <option key={k} value={k}>{STATUS_LABEL[k]}</option>)}
            </select></td>
          </tr>)}</tbody></table>
        <button className="upload-btn" style={{marginTop:14}} onClick={save}>Hifadhi Mahudhurio</button>
      </>}
    </div>
  );
}

`;
if (!s.includes('AttendancePanel')) {
  s = s.replace('export default function AdminModules', panel + 'export default function AdminModules');
  s = s.replace("if (tab === 'classes') return <ClassesPanel lists={lists} />;",
    "if (tab === 'classes') return <ClassesPanel lists={lists} />;\n  if (tab === 'attendance') return <AttendancePanel lists={lists} />;");
  fs.writeFileSync(path, s);
  console.log('Mahudhurio imewashwa');
} else console.log('Tayari ipo');
