const fs = require('fs');
const path = 'client/src/pages/AdminModules.jsx';
let s = fs.readFileSync(path, 'utf8');
const panel = `
function ClassesPanel({ lists }) {
  const [q, setQ] = useState('');
  const studentCount = (c) => lists.students.filter(st => (st.classId?._id || st.classId || st.class?._id || st.class) === c._id).length;
  const teacherNames = (c) => {
    const ts = lists.teachers.filter(t => (t.classes || []).some(x => (x?._id || x) === c._id));
    return ts.length ? ts.map(t => t.user?.firstName + ' ' + t.user?.lastName).join(', ') : '-';
  };
  const rows = lists.classes.filter(c => JSON.stringify(c).toLowerCase().includes(q.toLowerCase()));
  return (
    <div className="card">
      <div className="card-head"><h3 className="card-title"><School size={20} /> Madarasa</h3><span className="badge">{lists.classes.length}</span></div>
      <label className="search-box" style={{marginBottom:14}}><Search size={18} /><input placeholder="Tafuta darasa au code..." value={q} onChange={e=>setQ(e.target.value)} /></label>
      {rows.length === 0 ? <div className="empty"><School size={34} /><b>Hakuna darasa</b><small>Sajili darasa kwenye menu ya Usajili.</small></div> :
      <table className="data-table"><thead><tr><th>Darasa</th><th>Code</th><th>Wanafunzi</th><th>Walimu</th></tr></thead>
        <tbody>{rows.map(c => <tr key={c._id}>
          <td><b>{c.className}</b></td><td>{c.classCode || '-'}</td>
          <td>{studentCount(c)}</td><td>{teacherNames(c)}</td>
        </tr>)}</tbody></table>}
    </div>
  );
}

`;
if (!s.includes('ClassesPanel')) {
  s = s.replace('export default function AdminModules', panel + 'export default function AdminModules');
  s = s.replace("if (tab === 'teachers') return <TeachersPanel lists={lists} />;",
    "if (tab === 'teachers') return <TeachersPanel lists={lists} />;\n  if (tab === 'classes') return <ClassesPanel lists={lists} />;");
  fs.writeFileSync(path, s);
  console.log('Madarasa imewashwa');
} else console.log('Tayari ipo');
