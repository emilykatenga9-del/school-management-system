import { useEffect, useState } from 'react';
import api from '../lib/api.js';

export default function AcademicReports() {
  const [lessons, setLessons] = useState([]);
  const [teachers, setTeachers] = useState([]);
  const [attendance, setAttendance] = useState([]);
  const [announcements, setAnnouncements] = useState([]);
  const [date, setDate] = useState(new Date().toISOString().slice(0, 10));
  const [msg, setMsg] = useState('');
  const load = () => {
    api.get('/academic/lessons?date=' + date).then(r => setLessons(r.data.data || [])).catch(() => setMsg('Failed to load reports.'));
    api.get('/academic/attendance?date=' + date).then(r => setAttendance(r.data.data || [])).catch(() => {});
  };
  useEffect(load, [date]);
  useEffect(() => {
    api.get('/academic/teachers').then(r => setTeachers(r.data.data || [])).catch(() => {});
    api.get('/academic/announcements').then(r => setAnnouncements(r.data.data || [])).catch(() => {});
  }, []);
  const reportedIds = [...new Set(lessons.map(l => l.teacher?._id || l.teacher))];
  const notReported = teachers.filter(t => !reportedIds.includes(t._id));
  const act = async (l, action) => {
    let body = {};
    if (action === 'return') {
      const note = prompt('Reason for returning this report:');
      if (note === null) return;
      body = { reviewNote: note };
    }
    try {
      const r = await api.patch('/academic/lessons/' + l._id + '/' + action, body);
      setMsg(r.data.message); load();
    } catch (e) { setMsg('Error: ' + (e.response?.data?.message || e.message)); }
  };
  const STATUS = { submitted: ['Inasubiri', '#d97706'], approved: ['Imekubaliwa', '#16a34a'], returned: ['Imerudishwa', '#dc2626'] };
  return (<>
    <div className="card">
      <div className="card-head"><h3 className="card-title">Teacher Reports</h3><span className="badge">{lessons.length}</span></div>
      <form className="admin-form" onSubmit={e => e.preventDefault()} style={{margin:'12px 0'}}>
        <input type="date" value={date} onChange={e => setDate(e.target.value)} />
      </form>
      <div style={{display:'flex',gap:10,flexWrap:'wrap',margin:'12px 0'}}>
        <span style={{padding:'8px 14px',borderRadius:99,color:'#fff',fontWeight:700,background:'#16a34a'}}>Wamereporti: {reportedIds.length}/{teachers.length}</span>
        <span style={{padding:'8px 14px',borderRadius:99,color:'#fff',fontWeight:700,background:'#d97706'}}>Zinasubiri: {lessons.filter(l => (l.reportStatus || 'submitted') === 'submitted').length}</span>
        <span style={{padding:'8px 14px',borderRadius:99,color:'#fff',fontWeight:700,background:'#2563eb'}}>Attendance leo: {attendance.length} wamechukuliwa, {attendance.filter(a => a.status === 'absent').length} hawapo</span>
      </div>
      {notReported.length > 0 && <p><b>Hawajareporti:</b> {notReported.map(t => (t.user?.firstName || '') + ' ' + (t.user?.lastName || '')).join(', ')}</p>}
      {msg && <p style={{fontWeight:600}}>{msg}</p>}
      {lessons.length === 0 ? <div className="empty"><b>No reports on this date</b></div> :
      <table className="data-table"><thead><tr><th>Teacher</th><th>Subject / Topic</th><th>Class</th><th>Minutes</th><th>Status</th><th>Action</th></tr></thead>
        <tbody>{lessons.map(l => { const [label, color] = STATUS[l.reportStatus || 'submitted'] || STATUS.submitted; return <tr key={l._id}>
          <td><b>{l.teacher?.user?.firstName} {l.teacher?.user?.lastName}</b></td>
          <td><b>{l.subject}</b><br />{l.title}{l.teacherNotes ? <><br /><small className="muted">{l.teacherNotes}</small></> : null}</td>
          <td>{l.class?.className || '-'}</td><td>{l.durationMinutes}</td>
          <td><b style={{color}}>{label}</b></td>
          <td><div style={{display:'flex',gap:6}}>
            {l.reportStatus !== 'approved' && <button onClick={() => act(l, 'approve')}>Kubali</button>}
            {l.reportStatus !== 'returned' && <button onClick={() => act(l, 'return')}>Rudisha</button>}
          </div></td>
        </tr>; })}</tbody></table>}
    </div>
    <div className="card">
      <h3 className="card-title">Announcements</h3>
      {announcements.length === 0 ? <p className="muted">No announcements yet.</p> :
        announcements.map(a => <div key={a._id} style={{borderBottom:'1px solid #e2e8f0',padding:'10px 0'}}>
          <b>{a.title}</b><p style={{margin:'4px 0'}}>{a.content}</p>
          <small className="muted">{new Date(a.createdAt).toLocaleDateString('en-GB')}</small>
        </div>)}
    </div>
  </>);
}



