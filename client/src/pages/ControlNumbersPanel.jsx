import { useEffect, useState } from 'react';
import api from '../lib/api.js';

const mask = (n) => !n ? 'Haijawekwa' : '••••••' + String(n).slice(-4);
const name = (p) => ((p.user?.firstName || p.student?.user?.firstName || '') + ' ' + (p.user?.lastName || p.student?.user?.lastName || '')).trim() || 'Student';

export default function ControlNumbersPanel({ mode }) {
  const isAdmin = mode === 'admin';
  const base = isAdmin ? '/admin' : '/accountant';
  const [rows, setRows] = useState([]);
  const [q, setQ] = useState('');
  const [show, setShow] = useState({});
  const [msg, setMsg] = useState('');
  const load = () => api.get(base + '/students').then(r => setRows(r.data.data || [])).catch(e => setMsg('Error: ' + (e.response?.data?.message || e.message)));
  useEffect(() => { load(); }, []);
  const act = async (url, body, ok) => {
    try { const r = await api.patch(url, body); setMsg(r.data.message || ok); load(); }
    catch (e) { setMsg('Error: ' + (e.response?.data?.message || e.message)); }
  };
  const request = (p) => {
    const cn = prompt('New control number for ' + name(p) + '\nCurrent: ' + mask(p.controlNumber)); if (!cn) return;
    const reason = prompt('Reason for changing (required)'); if (!reason) return;
    act(base + '/students/' + p._id + '/control-request', { controlNumber: cn.trim(), reason }, 'Request sent to the Head');
  };
  const list = rows.filter(p => (name(p) + ' ' + '' + ' ' + (p.class?.className || '')).toLowerCase().includes(q.toLowerCase()));
  const pending = rows.filter(p => p.controlChangeStatus === 'pending');
  return <div className="card">
    <h3 className="card-title">🔐 Control Number za Students</h3>
    <p className="muted">Kwa usalama students of kibenki namba zimefichwa. Bonyeza Onyesha kuiona. {isAdmin ? 'You approve the changes.' : 'Changes must be approved by the Head first.'} Students and parents see only their own.</p>
    {msg && <p><b>{msg}</b></p>}
    {isAdmin && pending.length > 0 && <p style={{background:'#fff7ed',padding:10,borderRadius:8}}>⏳ Maombi yanayosubiri upitishaji: <b>{pending.length}</b></p>}
    <input placeholder="Search student, class or bill..." value={q} onChange={e => setQ(e.target.value)} style={{width:'100%',padding:10,margin:'10px 0'}} />
    {list.length === 0 ? <p className="muted">No students yet.</p> :
    <table className="data-table"><thead><tr><th>Student</th><th>Class</th><th>Parent</th><th>Control Number</th><th>Status</th><th></th></tr></thead>
    <tbody>{list.map(p => <tr key={p._id}>
      <td><b>{name(p)}</b></td><td>{p.class?.className || '-'}</td><td>{((p.guardian?.user?.firstName || '') + ' ' + (p.guardian?.user?.lastName || '')).trim() || '-'}</td>
      <td><b style={{letterSpacing:1}}>{show[p._id] ? (p.controlNumber || 'Haijawekwa') : mask(p.controlNumber)}</b>{' '}
        {p.controlNumber && <button onClick={() => setShow(s => ({...s, [p._id]: !s[p._id]}))}>{show[p._id] ? 'Ficha' : 'Onyesha'}</button>}</td>
      <td>{p.controlChangeStatus === 'pending'
        ? <span>⏳ Ombi: {mask(p.pendingControlNumber)}<br/><small>{p.controlChangeReason} — {p.controlChangeBy}</small></span>
        : p.controlChangeStatus === 'rejected' ? '❌ Ombi lilikataliwa' : '✅ Iko sawa'}</td>
      <td>{!isAdmin && p.controlChangeStatus !== 'pending' && <button onClick={() => request(p)}>Omba Kubadilisha</button>}
        {isAdmin && p.controlChangeStatus === 'pending' && <><button onClick={() => act(base + '/students/' + p._id + '/control-review', { approve: true }, 'Imepitishwa')}>✅ Pitisha</button>{' '}
        <button onClick={() => act(base + '/students/' + p._id + '/control-review', { approve: false }, 'Imekataliwa')}>❌ Kataa</button></>}</td>
    </tr>)}</tbody></table>}
  </div>;
}














