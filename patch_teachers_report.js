const fs = require('fs');
// 1. Jina kwenye menu
let dash = fs.readFileSync('client/src/pages/AdminDashboard.jsx', 'utf8');
dash = dash.replace("['timetable','Ratiba',CalendarDays]", "['timetable','Teachers Report',CalendarDays]");
fs.writeFileSync('client/src/pages/AdminDashboard.jsx', dash);

// 2. Panel iwe ya kuona tu
const path = 'client/src/pages/AdminModules.jsx';
let s = fs.readFileSync(path, 'utf8');
const start = s.indexOf('function TimetablePanel');
const end = s.indexOf('export default function AdminModules');
const panel = `function TimetablePanel({ lists }) {
  const [lessons, setLessons] = useState([]);
  const [filterClass, setFilterClass] = useState('');
  const [filterTeacher, setFilterTeacher] = useState('');
  const [msg, setMsg] = useState('');
  useEffect(() => {
    fetch(ATT_BASE + '/lessons', { headers: attHeaders() }).then(r => r.json())
      .then(d => setLessons(d.data || [])).catch(() => setMsg('Imeshindwa kupakia ripoti.'));
  }, []);
  const rows = lessons.filter(l =>
    (!filterClass || (l.class?._id || l.class) === filterClass) &&
    (!filterTeacher || (l.teacher?._id || l.teacher) === filterTeacher));
  const fmt = (d) => new Date(d).toLocaleString('en-GB', { weekday: 'short', day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' });
  return (
    <div className="card">
      <div className="card-head"><h3 className="card-title"><CalendarDays size={20} /> Teachers Report</h3><span className="badge">{rows.length}</span></div>
      <p className="muted">Ripoti za vipindi vilivyofundishwa, zinazotumwa na walimu wenyewe.</p>
      {msg && <p className="muted">{msg}</p>}
      <form className="admin-form" onSubmit={e => e.preventDefault()} style={{margin:'12px 0'}}>
        <select value={filterTeacher} onChange={e => setFilterTeacher(e.target.value)}>
          <option value="">Walimu wote</option>
          {lists.teachers.map(t => <option key={t._id} value={t._id}>{t.user?.firstName} {t.user?.lastName}</option>)}
        </select>
        <select value={filterClass} onChange={e => setFilterClass(e.target.value)}>
          <option value="">Madarasa yote</option>
          {lists.classes.map(c => <option key={c._id} value={c._id}>{c.className}</option>)}
        </select>
      </form>
      {rows.length === 0 ? <div className="empty"><CalendarDays size={34} /><b>Hakuna ripoti bado</b><small>Mwalimu akiripoti kipindi alichofundisha, kitaonekana hapa.</small></div> :
      <table className="data-table"><thead><tr><th>Tarehe na Saa</th><th>Mwalimu</th><th>Somo</th><th>Mada Aliyofundisha</th><th>Darasa</th><th>Dakika</th></tr></thead>
        <tbody>{rows.map(l => <tr key={l._id}>
          <td>{fmt(l.scheduledAt)}</td>
          <td><b>{l.teacher?.user?.firstName} {l.teacher?.user?.lastName}</b></td>
          <td>{l.subject}</td><td>{l.title}</td>
          <td>{l.class?.className || '-'}</td><td>{l.durationMinutes}</td>
        </tr>)}</tbody></table>}
    </div>
  );
}

`;
s = s.slice(0, start) + panel + s.slice(end);
fs.writeFileSync(path, s);
console.log('Teachers Report imewashwa');
