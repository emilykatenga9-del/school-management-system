import { useEffect, useState } from 'react';
const PAGE = 25;
export default function PaymentsPanel({ mode }) {
  const isAdmin = mode === 'admin';
  const base = (import.meta.env.VITE_API_URL || 'http://localhost:5000') + '/api/' + (isAdmin ? 'admin' : 'accountant');
  const headers = () => ({ 'Content-Type': 'application/json', Authorization: 'Bearer ' + localStorage.getItem(isAdmin ? 'adminToken' : 'token') });
  const [pays, setPays] = useState([]); const [students, setStudents] = useState([]);
  const [f, setF] = useState({ purpose: 'tuition' }); const [msg, setMsg] = useState('');
  const [q, setQ] = useState(''); const [term, setTerm] = useState(''); const [cls, setCls] = useState('');
  const [tab, setTab] = useState('all'); const [page, setPage] = useState(1); const [open, setOpen] = useState(null);
  const load = async () => {
    const py = await (await fetch(base + '/payments', { headers: headers() })).json(); setPays(py.data || []);
    const st = await (await fetch(base + '/students', { headers: headers() })).json().catch(() => ({})); setStudents(st.data || []);
  };
  useEffect(() => { load(); }, []);
  useEffect(() => { setPage(1); }, [q, term, cls, tab]);
  const create = async (e) => {
    e.preventDefault();
    const s = students.find(x => x._id === f.student);
    const body = { ...f, classId: s?.classId?._id || s?.classId || s?.class?._id || s?.class || null, guardian: s?.guardian?._id || s?.guardian || null };
    const r = await fetch(base + '/payments', { method: 'POST', headers: headers(), body: JSON.stringify(body) });
    const d = await r.json(); setMsg(r.ok ? 'Bili imewekwa' : 'Error: ' + (d.message || r.status));
    if (r.ok) { e.target.reset(); setF({ purpose: 'tuition' }); load(); }
  };
  const requestControl = async (x) => {
    const cn = prompt('Control number mpya\nYa sasa: ' + (x.controlNumber || 'hakuna')); if (!cn) return;
    const reason = prompt('Reason ya kubadilisha'); if (!reason) return;
    const r = await fetch(base + '/payments/' + x._id + '/control-request', { method: 'PATCH', headers: headers(), body: JSON.stringify({ controlNumber: cn, reason }) });
    const d = await r.json(); setMsg(r.ok ? 'Ombi lhas been sent kwa Mkuu, subiri upitishaji' : 'Error: ' + (d.message || r.status)); load();
  };
  const reviewControl = async (x, approve) => {
    const r = await fetch(base + '/payments/' + x._id + '/control-review', { method: 'PATCH', headers: headers(), body: JSON.stringify({ approve }) });
    const d = await r.json(); setMsg(d.message || ('Error ' + r.status)); load();
  };  const recordPay = async (x) => {
    const amt = prompt('Kiasi kilicholipwa sasa (TZS)\nDebt: ' + money(x.balance)); if (!amt) return;
    const method = prompt('Njia: cash, mobile_money, bank_transfer, card, cheque', 'mobile_money') || 'cash';
    const r = await fetch(base + '/payments/' + x._id + '/record', { method: 'PATCH', headers: headers(), body: JSON.stringify({ amountPaid: Number(amt), method }) });
    const d = await r.json(); setMsg(r.ok ? 'Payments yamerekodiwa' : 'Error: ' + (d.message || r.status)); load();
  };
  const money = (n) => 'TZS ' + (n || 0).toLocaleString();
  const stuName = (s) => ((s?.user?.firstName || '') + ' ' + (s?.user?.lastName || '')).trim();
  const className = (s) => s?.classId?.className || s?.class?.className || '-';
  const guardianOf = (s, bills) => {
    const g = s?.guardian?.user ? s.guardian : bills.find(b => b.guardian?.user)?.guardian;
    return g?.user ? g.user.firstName + ' ' + g.user.lastName : '-';
  };
  const terms = [...new Set(pays.map(x => x.term).filter(Boolean))];
  const classNames = [...new Set(students.map(className).filter(c => c !== '-'))];
  const bills = pays.filter(x => !term || x.term === term);
  const byStudent = students.map(s => {
    const mine = bills.filter(x => (x.student?._id || x.student) === s._id);
    const amount = mine.reduce((a,x) => a + x.amount, 0);
    const paidAmt = mine.reduce((a,x) => a + (x.amountPaid || 0), 0);
    const status = mine.length === 0 ? 'nobill' : paidAmt >= amount && amount > 0 ? 'paid' : paidAmt > 0 ? 'partial' : 'pending';
    return { s, mine, amount, paidAmt, balance: Math.max(amount - paidAmt, 0), status, guardian: guardianOf(s, mine) };
  }).filter(r => (!cls || className(r.s) === cls) &&
    (stuName(r.s) + ' ' + r.guardian + ' ' + className(r.s)).toLowerCase().includes(q.toLowerCase()));
  const groups = { all: byStudent, paid: byStudent.filter(r => r.status === 'paid'), partial: byStudent.filter(r => r.status === 'partial'),
    pending: byStudent.filter(r => r.status === 'pending'), nobill: byStudent.filter(r => r.status === 'nobill') };
  const rows = [...groups[tab]].sort((a,b) => b.balance - a.balance || stuName(a.s).localeCompare(stuName(b.s)));
  const pages = Math.max(Math.ceil(rows.length / PAGE), 1);
  const pageRows = rows.slice((page - 1) * PAGE, page * PAGE);
  const total = bills.reduce((a,x) => a + x.amount, 0);
  const collected = bills.reduce((a,x) => a + (x.amountPaid || 0), 0);
  const pct = total ? Math.round(collected / total * 100) : 0;
  const STATUS = { paid: ['Amelipa Kabisa','#16a34a'], partial: ['Amelipa Kidogo','#d97706'], pending: ['Hajalipa','#dc2626'], nobill: ['Hana Bili','#6b7280'] };
  const kpi = (label, value, sub, color) => (
    <div style={{flex:'1 1 180px',padding:18,borderRadius:16,background:'rgba(127,127,127,.08)',border:'1px solid rgba(127,127,127,.18)',borderTop:'4px solid ' + color}}>
      <small style={{letterSpacing:1,textTransform:'uppercase',opacity:.75}}>{label}</small>
      <h2 style={{margin:'6px 0 2px',fontSize:25}}>{value}</h2><small style={{opacity:.75}}>{sub}</small></div>
  );
  return (<>
    <div className="card">
      <div className="card-head"><div><h3 className="card-title">Fees & Payments</h3>
      <small className="muted">Student mmoja, row moja, pamoja na guardian wake{isAdmin ? ' | Mkuu: kuona tu' : ' | Accountant'}</small></div>
      <span className="badge">{pct}% Imekusanywa</span></div>
      {msg && <p>{msg}</p>}
      <div style={{display:'flex',gap:14,flexWrap:'wrap',margin:'16px 0'}}>
        {kpi('Bili All', money(total), students.length + ' wanafunzi', '#2563eb')}
        {kpi('Imekusanywa', money(collected), groups.paid.length + ' wamelipa kabisa', '#16a34a')}
        {kpi('Debt Lililobaki', money(total - collected), groups.partial.length + ' wamelipa kidogo', '#d97706')}
        {kpi('Hawajalipa', groups.pending.length, groups.nobill.length + ' hawana bili', '#dc2626')}
      </div>
      <div style={{height:10,borderRadius:99,background:'rgba(127,127,127,.2)',overflow:'hidden'}}>
        <div style={{height:'100%',width:pct + '%',background:'linear-gradient(90deg,#059669,#34d399)'}}></div></div>
      <form className="admin-form" onSubmit={e => e.preventDefault()} style={{marginTop:16}}>
        <input placeholder="Search mwanafunzi au guardian..." value={q} onChange={e => setQ(e.target.value)} />
        <select value={cls} onChange={e => setCls(e.target.value)}><option value="">Classes yote</option>{classNames.map(c => <option key={c}>{c}</option>)}</select>
        <select value={term} onChange={e => setTerm(e.target.value)}><option value="">Term zote</option>{terms.map(t => <option key={t}>{t}</option>)}</select>
      </form>
      {!isAdmin && <form className="admin-form" onSubmit={create} style={{marginTop:14}}>
        <select required defaultValue="" onChange={e => setF({ ...f, student: e.target.value })}><option value="" disabled>mwanafunzi</option>{students.map(x => <option key={x._id} value={x._id}>{x.user?.firstName} {x.user?.lastName}</option>)}</select>
        <input required placeholder="title mf. Fees Term 1" onChange={e => setF({ ...f, title: e.target.value })} />
        <select value={f.purpose} onChange={e => setF({ ...f, purpose: e.target.value })}>{['tuition','exam_fee','transport','uniform','books','hostel','activity','library','other'].map(p => <option key={p}>{p}</option>)}</select>
        <input required type="number" min="0" placeholder="amount TZS" onChange={e => setF({ ...f, amount: Number(e.target.value) })} />
        <input placeholder="term mf. Term 1" onChange={e => setF({ ...f, term: e.target.value })} />
        <input placeholder="academicYear mf. 2026" onChange={e => setF({ ...f, academicYear: e.target.value })} />
        <input type="date" onChange={e => setF({ ...f, dueDate: e.target.value })} />
        <button>Enter Bili</button></form>}
    </div>
    <div className="card">
      <div style={{display:'flex',gap:8,flexWrap:'wrap',marginBottom:16}}>
        {[['all','All'],['paid','Waliolipa Kabisa'],['partial','Waliolipa Kidogo'],['pending','Hawajalipa'],['nobill','Hawana Bili']].map(([k,label]) =>
          <button key={k} onClick={() => setTab(k)} style={{padding:'9px 16px',borderRadius:99,border:'1px solid rgba(127,127,127,.3)',cursor:'pointer',fontWeight:600,background: tab === k ? '#059669' : 'transparent',color: tab === k ? '#fff' : 'inherit'}}>{label} ({groups[k].length})</button>)}
      </div>
      {rows.length === 0 ? <p className="muted">No mwanafunzi kwenye kundi hili.</p> :
      <table className="data-table"><thead><tr><th>#</th><th>Student</th><th>Guardian</th><th>Class</th><th>Bili</th><th>Amelipa</th><th>Debt</th><th>Status</th><th></th></tr></thead>
        <tbody>{pageRows.map((r,i) => <>
          <tr key={r.s._id}><td>{(page - 1) * PAGE + i + 1}</td>
            <td><b>{stuName(r.s)}</b><br/><small style={{opacity:.7}}>{r.s.user?.email || ''}</small></td>
            <td>{r.guardian}</td><td>{className(r.s)}</td>
            <td>{money(r.amount)}<br/><small style={{opacity:.7}}>{r.mine.length} bili</small></td>
            <td>{money(r.paidAmt)}</td><td><b>{money(r.balance)}</b></td>
            <td><span style={{padding:'5px 11px',borderRadius:99,fontSize:12,fontWeight:700,color:'#fff',background:STATUS[r.status][1]}}>{STATUS[r.status][0]}</span></td>
            <td>{r.mine.length > 0 && <button onClick={() => setOpen(open === r.s._id ? null : r.s._id)}>{open === r.s._id ? 'Close' : 'Bili'}</button>}</td></tr>
          {open === r.s._id && <tr key={r.s._id + '-b'}><td></td><td colSpan={8}>
            {r.mine.map(x => <p key={x._id} style={{margin:'6px 0'}}>{x.title} ({x.purpose}{x.term ? ', ' + x.term : ''}): {money(x.amount)}, amelipa {money(x.amountPaid)}, deni <b>{money(x.balance)}</b> [{x.status}]
              {!isAdmin && x.status !== 'paid' && <> <button onClick={() => recordPay(x)}>Record</button></>}</p>)}
          </td></tr>}
        </>)}</tbody></table>}
      <div style={{display:'flex',gap:10,alignItems:'center',marginTop:16}}>
        <button disabled={page <= 1} onClick={() => setPage(page - 1)}>Nyuma</button>
        <span>Page {page} / {pages} | Students {rows.length}</span>
        <button disabled={page >= pages} onClick={() => setPage(page + 1)}>Mbele</button>
      </div>
    </div>
  </>);
}







