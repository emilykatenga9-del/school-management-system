import { useEffect, useState } from 'react';
import { CalendarDays, Printer, Trash2 } from 'lucide-react';

const DAYS = ['', 'Jumatatu', 'Jumanne', 'Jumatano', 'Alhamisi', 'Ijumaa', 'Jumamosi'];
const DEFAULT_TIMES = ['08:00-09:20','09:20-10:40','10:40-11:10','11:10-11:50','11:50-12:30','12:30-13:15','13:15-14:00','14:00-15:00','15:00-15:50','15:50-16:30','16:30-17:30'];
const BREAKS = { '10:40-11:10': 'BREAKFAST', '14:00-15:00': 'LUNCH & BREAK' };
const base = (import.meta.env.VITE_API_URL || 'http://localhost:5000') + '/api/academic';
const headers = () => ({ 'Content-Type': 'application/json', Authorization: 'Bearer ' + localStorage.getItem('token') });
const lbl = { display: 'block', fontSize: 12, fontWeight: 600, marginBottom: 4, opacity: .8 };
const btn = { padding: '8px 14px', borderRadius: 8, border: '1px solid #cbd5e1', background: '#fff', cursor: 'pointer', fontSize: 13, display: 'inline-flex', gap: 6, alignItems: 'center' };
const initials = (t) => t?.user ? (t.user.firstName[0] + '.' + t.user.lastName[0]).toUpperCase() : '';

export default function TimetablePanel() {
  const [classes, setClasses] = useState([]); const [teachers, setTeachers] = useState([]);
  const [entries, setEntries] = useState([]); const [day, setDay] = useState(1);
  const [f, setF] = useState({ classId: '', day: 1, startTime: '07:30', endTime: '08:10' });
  const [msg, setMsg] = useState(''); const [term, setTerm] = useState(1); const [editId, setEditId] = useState(null);

  const load = async (tm = term) => {
    const d = await (await fetch(base + '/timetable?term=' + tm + '&academicYear=2027', { headers: headers() })).json();
    setEntries(d.data || []);
  };
  useEffect(() => { (async () => {
    const cl = await (await fetch(base + '/classes', { headers: headers() })).json();
    const sorted = (cl.data || []).sort((a, b) => (a.grade || 99) - (b.grade || 99) || a.className.localeCompare(b.className));
    setClasses(sorted);
    const te = await (await fetch(base + '/teachers', { headers: headers() })).json(); setTeachers(te.data || []);
    if (sorted[0]) setF(prev => ({ ...prev, classId: sorted[0]._id }));
    load(1);
  })(); }, []);

  const add = async (e) => {
    e.preventDefault();
    const url = editId ? base + '/timetable/' + editId : base + '/timetable';
    const r = await fetch(url, { method: editId ? 'PATCH' : 'POST', headers: headers(), body: JSON.stringify({ ...f, day: Number(f.day), term, academicYear: '2027' }) });
    const d = await r.json(); setMsg(d.message); if (r.ok) { setEditId(null); load(); }
  };
  const edit = (x, classId, t, d) => {
    const [st, en] = t.split('-');
    if (x) { setEditId(x._id); setF({ classId, day: d, startTime: x.startTime, endTime: x.endTime, subject: x.subject, teacher: x.teacher?._id || x.teacher || '' }); }
    else { setEditId(null); setF({ classId, day: d, startTime: st, endTime: en, subject: '', teacher: '' }); }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };
  const copyTerm = async () => {
    const to = term === 1 ? 2 : 1;
    if (!window.confirm('Nakili ratiba ya Term ' + term + ' kwenda Term ' + to + '? Vipindi vya Term ' + to + ' vitafutwa kwanza.')) return;
    const r = await fetch(base + '/timetable/copy', { method: 'POST', headers: headers(), body: JSON.stringify({ fromTerm: term, toTerm: to, academicYear: '2027' }) });
    const d = await r.json(); setMsg(d.message); if (r.ok) { setTerm(to); load(to); }
  };
  const del = async (id) => { await fetch(base + '/timetable/' + id, { method: 'DELETE', headers: headers() }); load(); };

  const dayEntries = entries.filter(x => x.day === day);
  const times = [...new Set([...DEFAULT_TIMES, ...dayEntries.map(x => x.startTime + '-' + x.endTime)])].sort();
  const cell = (classId, t, d = day) => entries.find(x => x.day === d && (x.class?._id || x.class) === classId && x.startTime + '-' + x.endTime === t);

  const printPdf = () => {
    const allTimes = [...new Set([...DEFAULT_TIMES, ...entries.map(x => x.startTime + '-' + x.endTime)])].sort();
    const body = [1,2,3,4,5].map(d => allTimes.map((t, i) => {
      if (BREAKS[t]) return '<tr style="background:#fef3c7">' + (i === 0 ? '<td rowspan="' + allTimes.length + '"><b>' + DAYS[d] + '</b></td>' : '') + '<td>' + t + '</td><td colspan="' + classes.length + '"><b>' + BREAKS[t] + '</b></td></tr>';
      const cells = classes.map(c => { const x = cell(c._id, t, d); return '<td>' + (x ? '<b>' + x.subject + '</b><br><small>' + initials(x.teacher) + '</small>' : '') + '</td>'; }).join('');
      return '<tr>' + (i === 0 ? '<td rowspan="' + allTimes.length + '"><b>' + DAYS[d] + '</b></td>' : '') + '<td>' + t + '</td>' + cells + '</tr>';
    }).join('')).join('');
    const w = window.open('', '_blank');
    w.document.write('<html><head><title>Master Timetable</title><style>@page{size:A4 landscape;margin:10mm}body{font-family:Arial}h2{text-align:center;margin:0 0 10px}table{width:100%;border-collapse:collapse}th,td{border:1px solid #333;padding:4px;text-align:center;font-size:11px}th{background:#1e3a5f;color:#fff}</style></head><body>'
      + '<h2>ST. NEWMAN SECONDARY SCHOOL</h2><h3 style="text-align:center;margin:0 0 10px">RATIBA KUU YA MASOMO</h3>'
      + '<table><tr><th>Siku</th><th>Muda</th>' + classes.map(c => '<th>' + c.className + '</th>').join('') + '</tr>' + body + '</table>'
      + '<p style="margin-top:14px;font-size:12px">Imetengenezwa na: Academic Office &nbsp;|&nbsp; Imepitishwa na Mkuu students of Shule: __________________</p>'
      + '<script>window.onload=()=>window.print()<\\/script></body></html>');
    w.document.close();
  };

  return (<div className="card">
    <div className="card-head"><h3 className="card-title"><CalendarDays size={20} /> Master Timetable</h3>
      <button style={btn} onClick={printPdf}><Printer size={16} /> Print PDF</button></div>
    <p className="muted">Mtiririko students of madarasa yote, Form One hadi Form Six. Kwenye kisanduku: somo na vifupi vya mwalimu. Mfumo unazuia mwalimu au darasa kupangwa mara mbili muda mmoja.</p>
    {msg && <p className="muted" style={{ marginTop: 8 }}><b>{msg}</b></p>}

    <div style={{ display: 'flex', gap: 10, margin: '14px 0 0', alignItems: 'center', flexWrap: 'wrap' }}><b>Term:</b>{[1,2].map(tm => <button key={tm} style={{ ...btn, ...(term === tm ? { background: '#1e3a5f', color: '#fff' } : {}) }} onClick={() => { setTerm(tm); setEditId(null); load(tm); }}>Term {tm}</button>)}<button style={btn} onClick={copyTerm}>Nakili kwenda Term {term === 1 ? 2 : 1}</button><span className="muted">Bonyeza kisanduku kubadili kipindi, au kisanduku wazi kuongeza.</span></div>`n    <form className="admin-form" onSubmit={add} style={{ margin: '16px 0', display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(150px,1fr))', gap: 14 }}>
      <div><label style={lbl}>Class</label><select value={f.classId} onChange={e => setF({ ...f, classId: e.target.value })}>{classes.map(c => <option key={c._id} value={c._id}>{c.className}</option>)}</select></div>
      <div><label style={lbl}>Siku</label><select value={f.day} onChange={e => setF({ ...f, day: e.target.value })}>{[1,2,3,4,5,6].map(d => <option key={d} value={d}>{DAYS[d]}</option>)}</select></div>
      <div><label style={lbl}>Kuanza</label><input type="time" value={f.startTime} onChange={e => setF({ ...f, startTime: e.target.value })} /></div>
      <div><label style={lbl}>Kumaliza</label><input type="time" value={f.endTime} onChange={e => setF({ ...f, endTime: e.target.value })} /></div>
      <div><label style={lbl}>Subject (kifupi)</label><input required placeholder="Mf. MATH" value={f.subject || ''} onChange={e => setF({ ...f, subject: e.target.value.toUpperCase() })} /></div>
      <div><label style={lbl}>Teacher</label><select value={f.teacher || ''} onChange={e => setF({ ...f, teacher: e.target.value })}><option value="">Bila mwalimu</option>{teachers.map(t => <option key={t._id} value={t._id}>{t.user?.firstName} {t.user?.lastName} ({initials(t)})</option>)}</select></div>
      <div style={{ alignSelf: 'end' }}><button style={{ width: '100%', padding: '10px 12px' }}>{editId ? 'Save Mabadiliko' : 'Add Kipindi'}</button>{editId && <button type="button" style={{ width: '100%', marginTop: 6 }} onClick={() => setEditId(null)}>Ghairi</button>}</div>
    </form>

<style>{`.tt-grid{width:100%;border-collapse:collapse;table-layout:fixed}
.tt-grid th,.tt-grid td{border:1px solid rgba(148,163,184,.45);padding:8px 4px;text-align:center;vertical-align:middle;word-break:break-word}
.tt-grid th{background:rgba(30,58,95,.55);font-size:12px;text-transform:uppercase}
.tt-grid td:first-child,.tt-grid th:first-child{width:104px;font-size:12px}`}</style>
    {[1,2,3,4,5].map(d => {
      const dEntries = entries.filter(x => x.day === d);
      const dTimes = [...new Set([...DEFAULT_TIMES, ...dEntries.map(x => x.startTime + '-' + x.endTime)])].sort();
      return <div key={d} style={{ marginBottom: 26 }}>
        <h4 style={{ margin: '0 0 8px', padding: '8px 12px', background: '#1e3a5f', color: '#fff', borderRadius: 8 }}>{DAYS[d].toUpperCase()}</h4>
        <div style={{ overflowX: 'auto' }}><table className="tt-grid">
          <thead><tr><th>Muda</th>{classes.map(c => <th key={c._id}>{c.className}</th>)}</tr></thead>
          <tbody>{dTimes.map((t, ti) => BREAKS[t]
            ? <tr key={t} style={{ background: 'rgba(245,158,11,.18)' }}><td><b>{t}</b></td><td colSpan={classes.length}><b>{BREAKS[t]}</b></td></tr>
            : <tr key={t}><td><b>P{dTimes.slice(0, ti + 1).filter(x => !BREAKS[x]).length}</b><br /><small>{t}</small></td>
              {classes.map(c => { const x = cell(c._id, t, d); return <td key={c._id} onClick={() => edit(x, c._id, t, d)} style={{ cursor: 'pointer' }} title="Bonyeza kubadili">
                {x ? <div><b>{x.subject}</b><br /><small className="muted">{initials(x.teacher)}</small>
                  <button title="Delete" onClick={(e) => { e.stopPropagation(); del(x._id); }} style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#ef4444' }}><Trash2 size={13} /></button></div> : ''}
              </td>; })}</tr>)}</tbody></table></div>
      </div>;
    })}
    {classes.length < 6 && <p className="muted" style={{ marginTop: 10 }}>Classes yaliyopo ni {classes.length} tu. Form zinazokosekana ziongezwe kwenye Admin, Classes, ndipo zitaonekana hapa kwa mtiririko.</p>}
  </div>);
}









