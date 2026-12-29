const fs = require('fs');
const path = 'client/src/pages/AdminModules.jsx';
let s = fs.readFileSync(path, 'utf8');
const panel = `
function TeachersPanel({ lists }) {
  const [q, setQ] = useState('');
  const classNames = (t) => {
    const arr = t.classes || [];
    if (!arr.length) return '-';
    return arr.map(c => c?.className || lists.classes.find(x => x._id === (c?._id || c))?.className || '-').join(', ');
  };
  const rows = lists.teachers.filter(t => JSON.stringify(t).toLowerCase().includes(q.toLowerCase()));
  return (
    <div className="card">
      <div className="card-head"><h3 className="card-title"><Users size={20} /> Walimu</h3><span className="badge">{lists.teachers.length}</span></div>
      <label className="search-box" style={{marginBottom:14}}><Search size={18} /><input placeholder="Tafuta mwalimu, email, darasa..." value={q} onChange={e=>setQ(e.target.value)} /></label>
      {rows.length === 0 ? <div className="empty"><Users size={34} /><b>Hakuna mwalimu</b><small>Sajili mwalimu kwenye menu ya Usajili.</small></div> :
      <table className="data-table"><thead><tr><th>Jina</th><th>Email</th><th>Simu</th><th>Jinsia</th><th>Sifa</th><th>Madarasa</th></tr></thead>
        <tbody>{rows.map(t => <tr key={t._id}>
          <td><b>{t.user?.firstName} {t.user?.lastName}</b></td>
          <td>{t.user?.email || '-'}</td><td>{t.user?.phone || '-'}</td>
          <td>{t.user?.gender || '-'}</td><td>{t.qualificationTitle || '-'}</td><td>{classNames(t)}</td>
        </tr>)}</tbody></table>}
    </div>
  );
}

`;
if (!s.includes('TeachersPanel')) {
  s = s.replace('export default function AdminModules', panel + 'export default function AdminModules');
  s = s.replace("if (tab === 'students') return <StudentsPanel lists={lists} />;",
    "if (tab === 'students') return <StudentsPanel lists={lists} />;\n  if (tab === 'teachers') return <TeachersPanel lists={lists} />;");
  fs.writeFileSync(path, s);
  console.log('Walimu imewashwa');
} else console.log('Tayari ipo');
