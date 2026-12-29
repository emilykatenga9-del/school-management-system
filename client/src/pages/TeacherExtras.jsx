import { useEffect, useState } from 'react';
import api from '../lib/api.js';

const badge = (s) => ({ padding:'3px 10px', borderRadius:999, fontSize:12, fontWeight:700,
  background: s==='approved'?'#dcfce7':s==='returned'?'#fee2e2':'#fef9c3',
  color: s==='approved'?'#166534':s==='returned'?'#991b1b':'#854d0e' });
const statusLabel = { approved:'Imekubaliwa ✅', returned:'Imerudishwa ↩️', submitted:'Inasubiri ukaguzi ⏳' };

export function MyReports() {
  const [rows, setRows] = useState([]);
  useEffect(() => { api.get('/teacher/lessons').then(r => setRows(r.data.data || [])).catch(() => {}); }, []);
  return <div className="card"><h3 className="card-title">Ripoti Zangu za Kufundisha ({rows.length})</h3>
    {rows.length===0 ? <p className="muted">Bado hujatuma ripoti. Nenda Ripoti & Assignment.</p> :
      rows.map(x => <div key={x._id} style={{borderBottom:'1px solid #334155',padding:'12px 0'}}>
        <div style={{display:'flex',justifyContent:'space-between',gap:10,flexWrap:'wrap'}}>
          <b>{x.subject} — {x.title}</b><span style={badge(x.reportStatus||'submitted')}>{statusLabel[x.reportStatus||'submitted']}</span>
        </div>
        <small className="muted">{x.class?.className || ''} • {new Date(x.scheduledAt).toLocaleString('en-GB')} • dakika {x.durationMinutes}</small>
        {x.teacherNotes && <p style={{margin:'6px 0'}}>{x.teacherNotes}</p>}
        {x.reportStatus==='returned' && x.reviewNote && <p style={{color:'#fca5a5',margin:'6px 0'}}>Sababu ya kurudishwa: {x.reviewNote}</p>}
      </div>)}
  </div>;
}

export function Attendance() {
  const [classes, setClasses] = useState([]); const [students, setStudents] = useState([]);
  const [classId, setClassId] = useState(''); const [date, setDate] = useState(new Date().toISOString().slice(0,10));
  const [marks, setMarks] = useState({}); const [msg, setMsg] = useState('');
  useEffect(() => {
    api.get('/teacher/my-classes').then(r => setClasses(r.data.data || [])).catch(() => {});
    api.get('/teacher/my-students').then(r => setStudents(r.data.data || [])).catch(() => {});
  }, []);
  const list = students.filter(s => (s.class?._id || s.class) === classId);
  const save = async () => {
    setMsg('');
    try {
      const records = list.map(s => ({ student: s._id, status: marks[s._id] || 'present' }));
      const r = await api.post('/teacher/attendance/bulk', { classId, date, records });
      setMsg('✅ Mahudhurio yamehifadhiwa: ' + records.length + ' wanafunzi.');
    } catch (e) { setMsg('Error: ' + (e.response?.data?.message || e.message)); }
  };
  return <div className="card"><h3 className="card-title">Mahudhurio ya Darasa</h3>
    {msg && <p><b>{msg}</b></p>}
    <div style={{display:'grid',gridTemplateColumns:'repeat(auto-fit,minmax(220px,1fr))',gap:14,margin:'14px 0'}}>
      <div><label style={{display:'block',fontSize:13,fontWeight:600,marginBottom:6}}>Darasa</label>
        <select value={classId} onChange={e=>setClassId(e.target.value)} style={{width:'100%',boxSizing:'border-box'}}>
          <option value="">Chagua darasa</option>
          {classes.map(c => <option key={c._id} value={c._id} style={{color:'#0f172a',background:'#fff'}}>{c.className}</option>)}
        </select></div>
      <div><label style={{display:'block',fontSize:13,fontWeight:600,marginBottom:6}}>Tarehe</label>
        <input type="date" value={date} onChange={e=>setDate(e.target.value)} style={{width:'100%',boxSizing:'border-box'}} /></div>
    </div>
    {classId && list.length===0 && <p className="muted">Hakuna wanafunzi kwenye darasa hili bado.</p>}
    {list.map(s => <div key={s._id} style={{display:'flex',justifyContent:'space-between',alignItems:'center',gap:10,borderBottom:'1px solid #334155',padding:'10px 0'}}>
      <span>{s.user?.firstName} {s.user?.lastName}</span>
      <select value={marks[s._id] || 'present'} onChange={e=>setMarks(m=>({...m,[s._id]:e.target.value}))}>
        <option value="present">Yupo</option><option value="absent">Hayupo</option>
        <option value="late">Amechelewa</option><option value="excused">Ruhusa</option>
      </select>
    </div>)}
    {list.length>0 && <button onClick={save} style={{width:'100%',padding:12,marginTop:16}}>Hifadhi Mahudhurio</button>}
  </div>;
}

export function Events() {
  const [rows, setRows] = useState([]);
  useEffect(() => { api.get('/teacher/events').then(r => setRows(r.data.data || [])).catch(() => {}); }, []);
  return <div className="card"><h3 className="card-title">Matukio ya Shule</h3>
    {rows.length===0 ? <p className="muted">Hakuna matukio bado.</p> :
      rows.map(x => <div key={x._id} style={{borderBottom:'1px solid #334155',padding:'10px 0'}}>
        <b>{x.title}</b><p style={{margin:'4px 0'}}>{x.description}</p>
        <small className="muted">{x.startDate ? new Date(x.startDate).toLocaleDateString('en-GB') : ''}{x.venue ? ' • '+x.venue : ''}</small>
      </div>)}
  </div>;
}
