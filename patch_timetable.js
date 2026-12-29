const fs = require('fs');
const path = 'client/src/pages/AdminModules.jsx';
let s = fs.readFileSync(path, 'utf8');
const panel = `
function TimetablePanel({ lists }) {
  const [lessons, setLessons] = useState([]);
  const [filterClass, setFilterClass] = useState('');
  const [msg, setMsg] = useState('');
  const [form, setForm] = useState({ title: '', subject: '', classId: '', teacher: '', scheduledAt: '', durationMinutes: 40 });
  const load = () => fetch(ATT_BASE + '/lessons', { headers: attHeaders() }).then(r => r.json()).then(d => setLessons(d.data || [])).catch(() => setMsg('Imeshindwa kupakia ratiba.'));
  useEffect(load, []);
  const set = (k, v) => setForm(f => ({ ...f, [k]: v }));
  const save = async (e) => {
    e.preventDefault(); setMsg('Inahifadhi...');
    const res = await fetch(ATT_BASE + '/lessons', { method: 'POST', headers: attHeaders(), body: JSON.stringify({ ...form, durationMinutes: Number(form.durationMinutes) }) });
    const data = await res.json();
    if (!res.ok) return setMsg('Error: ' + (data.message || res.status));
    setMsg('Kipindi kimeongezwa.'); setForm({ title: '', subject: '', classId: '', teacher: '', scheduledAt: '', durationMinutes: 40 }); load();
  };
  const remove = async (id) => {
    if (!window.confirm('Futa kipindi hiki?')) return;
    const res = await fetch(ATT_BASE + '/lessons/' + id, { method: 'DELETE', headers: attHeaders() });
    if (res.ok) { setMsg('Kipindi kimefutwa.'); load(); } else setMsg('Imeshindwa kufuta.');
  };
  const rows = lessons.filter(l => !filterClass || (l.class?._id || l.class) === filterClass);
  const fmt = (d) => new Date(d).toLocaleString('en-GB', { weekday: 'short', day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' });
  return (
    <div className="card">
      <div className="card-head"><h3 className="card-title"><CalendarDays size={20} /> Ratiba</h3><span className="badge">{rows.length}</span></div>
      <form className="admin-form" onSubmit={save}>
        <input required placeholder="Kichwa mf. Algebra" value={form.title} onChange={e => set('title', e.target.value)} />
        <input required placeholder="Somo mf. Mathematics" value={form.subject} onChange={e => set('subject', e.target.value)} />
        <select required value={form.classId} onChange={e => set('classId', e.target.value)}>
          <option value="" disabled>Chagua darasa</option>
          {lists.classes.map(c => <option key={c._id} value={c._id}>{c.className}</option>)}
        </select>
        <select required value={form.teacher} onChange={e => set('teacher', e.target.value)}>
          <option value="" disabled>Chagua mwalimu</option>
          {lists.teachers.map(t => <option key={t._id} value={t._id}>{t.user?.firstName} {t.user?.lastName}</option>)}
        </select>
        <input required type="datetime-local" value={form.scheduledAt} onChange={e => set('scheduledAt', e.target.value)} />
        <input required type="number" min="1" max="480" placeholder="Dakika" value={form.durationMinutes} onChange={e => set('durationMinutes', e.target.value)} />
        <button>Ongeza Kipindi</button>
      </form>
      {msg && <p className="muted" style={{margin:'10px 0'}}>{msg}</p>}
      <select value={filterClass} onChange={e => setFilterClass(e.target.value)} style={{margin:'8px 0 14px'}}>
        <option value="">Madarasa yote</option>
        {lists.classes.map(c => <option key={c._id} value={c._id}>{c.className}</option>)}
      </select>
      {rows.length === 0 ? <div className="empty"><CalendarDays size={34} /><b>Hakuna vipindi</b><small>Ongeza kipindi cha kwanza hapo juu.</small></div> :
      <table className="data-table"><thead><tr><th>Muda</th><th>Somo</th><th>Kichwa</th><th>Darasa</th><th>Mwalimu</th><th>Dakika</th><th></th></tr></thead>
        <tbody>{rows.map(l => <tr key={l._id}>
          <td>{fmt(l.scheduledAt)}</td><td><b>{l.subject}</b></td><td>{l.title}</td>
          <td>{l.class?.className || '-'}</td><td>{l.teacher?.user?.firstName} {l.teacher?.user?.lastName}</td>
          <td>{l.durationMinutes}</td>
          <td><button className="link-btn" onClick={() => remove(l._id)}>Futa</button></td>
        </tr>)}</tbody></table>}
    </div>
  );
}

`;
if (!s.includes('TimetablePanel')) {
  s = s.replace('export default function AdminModules', panel + 'export default function AdminModules');
  s = s.replace("if (tab === 'attendance') return <AttendancePanel lists={lists} />;",
    "if (tab === 'attendance') return <AttendancePanel lists={lists} />;\n  if (tab === 'timetable') return <TimetablePanel lists={lists} />;");
  fs.writeFileSync(path, s);
  console.log('Ratiba imewashwa');
} else console.log('Tayari ipo');
