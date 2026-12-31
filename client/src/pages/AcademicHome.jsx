import { useEffect, useState } from 'react';
import api from '../lib/api.js';
import { ClipboardCheck, Users, CalendarCheck, Megaphone } from 'lucide-react';

export function AcademicHome({ go }) {
  const [lessons, setLessons] = useState([]);
  const [teachers, setTeachers] = useState([]);
  const [attendance, setAttendance] = useState([]);
  const [ann, setAnn] = useState([]);
  const today = new Date().toISOString().slice(0, 10);
  useEffect(() => {
    api.get('/academic/lessons?date=' + today).then(r => setLessons(r.data.data || [])).catch(() => {});
    api.get('/academic/teachers').then(r => setTeachers(r.data.data || [])).catch(() => {});
    api.get('/academic/attendance?date=' + today).then(r => setAttendance(r.data.data || [])).catch(() => {});
    api.get('/academic/announcements').then(r => setAnn(r.data.data || [])).catch(() => {});
  }, []);
  const reported = [...new Set(lessons.map(l => l.teacher?._id || l.teacher))].length;
  const pending = lessons.filter(l => (l.reportStatus || 'submitted') === 'submitted').length;
  const absent = attendance.filter(a => a.status === 'absent').length;
  const cards = [
    [ClipboardCheck, 'Reports today', reported + ' / ' + teachers.length + ' teachers', pending + ' waiting for review', 'reports', '#2563eb'],
    [CalendarCheck, 'Attendance today', attendance.length + ' recorded', absent + ' absent', 'reports', '#16a34a'],
    [Users, 'Teachers', teachers.length, 'View their subjects', 'teachers', '#7c3aed'],
    [Megaphone, 'Announcements', ann.length, ann[0]?.title || 'No announcement', 'announcements', '#ea580c'],
  ];
  return (<>
    <div className="module-grid">
      {cards.map(([Icon, t, big, small, tab, color]) =>
        <button key={t} className="module-box" onClick={() => go(tab)} style={{textAlign:'left',cursor:'pointer',border:'none'}}>
          <Icon size={22} color={color} /><b>{t}</b><span className="module-big">{big}</span><span>{small}</span>
        </button>)}
    </div>
    <div className="card"><h3 className="card-title">Assignment za leo</h3>
      {pending > 0 && <p>?? Reports {pending} teacher reports are waiting for your review.</p>}
      {reported < teachers.length && <p>?? Teachers {teachers.length - reported} have not reported yet today.</p>}
      {absent > 0 && <p>?? Students {absent} are absent today.</p>}
      {pending === 0 && reported >= teachers.length && absent === 0 && <p className="muted">Nothing pending. Clean work. ?</p>}
    </div>
  </>);
}

export function AcademicTeachers() {
  const [teachers, setTeachers] = useState([]);
  useEffect(() => { api.get('/academic/teachers').then(r => setTeachers(r.data.data || [])).catch(() => {}); }, []);
  return <div className="card">
    <div className="card-head"><h3 className="card-title">Teachers & Subjects</h3><span className="badge">{teachers.length}</span></div>
    {teachers.length === 0 ? <div className="empty"><b>No teachers</b></div> :
    <table className="data-table"><thead><tr><th>Teacher</th><th>Subjects</th><th>Phone</th></tr></thead>
      <tbody>{teachers.map(t => <tr key={t._id}>
        <td><b>{t.user?.firstName} {t.user?.lastName}</b></td>
        <td>{(t.subjects || []).join(', ') || t.subject || '-'}</td>
        <td>{t.user?.phone || t.phone || '-'}</td>
      </tr>)}</tbody></table>}
  </div>;
}

export function AcademicAnnouncements() {
  const [ann, setAnn] = useState([]);
  const [form, setForm] = useState({ title:'', content:'', targetAudience:'teachers' });
  const [msg, setMsg] = useState('');
  const load = () => api.get('/academic/announcements').then(r => setAnn(r.data.data || [])).catch(() => {});
  useEffect(load, []);
  const inp = { width:'100%', padding:'9px 11px', borderRadius:8, border:'1px solid #cbd5e1', marginBottom:10, boxSizing:'border-box' };
  const submit = async e => {
    e.preventDefault();
    try { await api.post('/academic/announcements', form); setForm({ title:'', content:'', targetAudience:'teachers' }); setMsg('Announcement lhas been sent ?'); load(); }
    catch (err) { setMsg(err.response?.data?.message || 'Imeshindikana'); }
  };
  return <div className="card"><h3 className="card-title">Academic Announcements</h3>
    <form onSubmit={submit}>
      <input required placeholder="Announcement title" style={inp} value={form.title} onChange={e=>setForm({...form,title:e.target.value})} />
      <textarea required placeholder="Description..." rows={3} style={inp} value={form.content} onChange={e=>setForm({...form,content:e.target.value})} />
      <select style={inp} value={form.targetAudience} onChange={e=>setForm({...form,targetAudience:e.target.value})}>
        <option value="teachers">Teachers</option><option value="students">Students</option>
        <option value="guardians">Parents</option><option value="all">All</option>
      </select>
      <button style={{padding:'9px 18px',borderRadius:8,border:'none',background:'#2563eb',color:'#fff',cursor:'pointer'}}>Send Announcement</button>
      {msg && <p className="muted">{msg}</p>}
    </form>
    {ann.length === 0 ? <p className="muted">No announcements yet.</p> :
      ann.map(a => <div key={a._id} style={{borderBottom:'1px solid #e2e8f0',padding:'10px 0'}}>
        <b>{a.title}</b> {a.category==='academic' && <small style={{color:'#2563eb'}}>â€¢ Academic</small>}
        <p style={{margin:'4px 0'}}>{a.content}</p>
        <small className="muted">{new Date(a.createdAt).toLocaleDateString('en-GB')}</small>
      </div>)}
  </div>;
}














