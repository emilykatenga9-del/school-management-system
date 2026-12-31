import { useEffect, useState } from 'react';

const BASE = (import.meta.env.VITE_API_URL || 'http://localhost:5000') + '/api/admin';
const headers = () => ({ 'Content-Type': 'application/json', Authorization: 'Bearer ' + localStorage.getItem('adminToken') });

export default function AdminExtras() {
  const [ann, setAnn] = useState([]);
  const [ev, setEv] = useState([]);
  const [classes, setClasses] = useState([]);
  const [teachers, setTeachers] = useState([]);
  const [asg, setAsg] = useState([]);
  const [subs, setSubs] = useState([]);
  const [res, setRes] = useState([]);
  const [students, setStudents] = useState([]); const [pays, setPays] = useState([]);
  const [msg, setMsg] = useState('');
  const [f, setF] = useState({});
  const set = (k, v) => setF((x) => ({ ...x, [k]: v }));

  const load = async () => {
    const a = await (await fetch(BASE + '/announcements', { headers: headers() })).json();
    const e = await (await fetch(BASE + '/events', { headers: headers() })).json();
    setAnn(a.data || []); setEv(e.data || []);
    const cl = await (await fetch(BASE + '/classes', { headers: headers() })).json();
    const te = await (await fetch(BASE + '/teachers', { headers: headers() })).json();
    const as = await (await fetch(BASE + '/assignments', { headers: headers() })).json();
    setClasses(cl.data || []); setTeachers(te.data || []); setAsg(as.data || []);
    const rs = await (await fetch(BASE + '/resources', { headers: headers() })).json(); setRes(rs.data || []);
    const st = await (await fetch(BASE + '/students', { headers: headers() })).json(); setStudents(st.data || []);
    const py = await (await fetch(BASE + '/payments', { headers: headers() })).json(); setPays(py.data || []);
  };
  useEffect(() => { load(); }, []);

  const create = async (e, path, fields) => {
    e.preventDefault(); setMsg('');
    const body = {}; fields.forEach((k) => { body[k] = f[path + '_' + k]; });
    const res = await fetch(BASE + '/' + path, { method: 'POST', headers: headers(), body: JSON.stringify(body) });
    const data = await res.json();
    if (!res.ok) return setMsg('Error: ' + (data.message || res.status));
    setMsg(path + ' has been added ?'); e.target.reset(); load();
  };

  const viewSubs = async (id) => { const r = await (await fetch(BASE + '/assignments/' + id + '/submissions', { headers: headers() })).json(); setSubs(r.data || []); };
  const createAssignment = async (e) => {
    e.preventDefault(); setMsg('');
    const fd = new FormData();
    ['assignmentName','assignmentDescription','assignmentType','assignmentScore','classId','teacher','dueDate'].forEach((k) => { const v = f['assignments_' + k]; if (v !== undefined && v !== '') fd.append(k, v); });
    if (f.assignments_file) fd.append('file', f.assignments_file);
    const res = await fetch(BASE + '/assignments', { method: 'POST', headers: { Authorization: 'Bearer ' + localStorage.getItem('adminToken') }, body: fd });
    const data = await res.json();
    if (!res.ok) return setMsg('Error: ' + (data.message || res.status));
    setMsg('assignments has been added'); e.target.reset(); load();
  };

  const createResource = async (e) => {
    e.preventDefault(); setMsg('');
    const fd = new FormData();
    ['resourceName','resourceDescription','classId'].forEach((k) => { const v = f['resources_' + k]; if (v !== undefined && v !== '') fd.append(k, v); });
    if (f.resources_file) fd.append('file', f.resources_file);
    const r = await fetch(BASE + '/resources', { method: 'POST', headers: { Authorization: 'Bearer ' + localStorage.getItem('adminToken') }, body: fd });
    const data = await r.json();
    if (!r.ok) return setMsg('Error: ' + (data.message || r.status));
    setMsg('resources has been added'); e.target.reset(); load();
  };

  const recordPay = async (id) => {
    const amt = prompt('Amount paid (TZS)'); if (!amt) return;
    const r = await fetch(BASE + '/payments/' + id + '/record', { method: 'PATCH', headers: headers(), body: JSON.stringify({ amountPaid: Number(amt), method: 'mobile_money' }) });
    const data = await r.json();
    if (!r.ok) return setMsg('Error: ' + (data.message || r.status));
    setMsg('Payments yamerekodiwa'); load();
  };

  return (<>
    {msg && <div className="card"><p>{msg}</p></div>}
    <div className="card"><h3>Announcement (Announcement)</h3>
      <form className="admin-form" onSubmit={(e)=>create(e,'announcements',['title','content','category','severity','targetAudience'])}>
        <input required placeholder="Announcement title" onChange={(e)=>set('announcements_title',e.target.value)} />
        <input required placeholder="Announcement message" onChange={(e)=>set('announcements_content',e.target.value)} />
        <select required defaultValue="" onChange={(e)=>set('announcements_category',e.target.value)}>
          <option value="" disabled>Announcement type</option><option value="general">General</option><option value="academic">Subjects</option><option value="event">Event</option><option value="holiday">Holiday</option><option value="other">Other</option>
        </select>
        <select required defaultValue="" onChange={(e)=>set('announcements_severity',e.target.value)}>
          <option value="" disabled>Umuhimu</option><option value="low">General</option><option value="medium">Muhimu</option><option value="high">Muhimu sana</option><option value="critical">Dharura</option>
        </select>
        <select required defaultValue="" onChange={(e)=>set('announcements_targetAudience',e.target.value)}>
          <option value="" disabled>Who is it for?</option><option value="all">All</option><option value="staff">All staff (teachers, academic, accountant)</option><option value="teachers">Teachers only</option><option value="academic">Academic only</option><option value="accountant">Accountant only</option><option value="students">Students only</option><option value="guardians">Parents only</option>
        </select>
        <button>Send Announcement</button>
      </form>
      <ul>{ann.map(a=><li key={a._id}>{a.title} ({a.targetAudience})</li>)}</ul>
    </div>
    <div className="card"><h3>Event (Event)</h3>
      <form className="admin-form" onSubmit={(e)=>create(e,'events',['title','description','startDate','endDate','location'])}>
        <input required placeholder="title" onChange={(e)=>set('events_title',e.target.value)} />
        <input required placeholder="description" onChange={(e)=>set('events_description',e.target.value)} />
        <input required type="date" onChange={(e)=>set('events_startDate',e.target.value)} />
        <input required type="date" onChange={(e)=>set('events_endDate',e.target.value)} />
        <input required placeholder="location" onChange={(e)=>set('events_location',e.target.value)} />
        <button>Enter Event</button>
      </form>
      <ul>{ev.map(x=><li key={x._id}>{x.title} - {x.location}</li>)}</ul>
    </div>
    <div className="card"><h3>Assignment</h3>
      <form className="admin-form" onSubmit={createAssignment}>
        <input required placeholder="assignmentName" onChange={(e)=>set('assignments_assignmentName',e.target.value)} />
        <input required placeholder="assignmentDescription" onChange={(e)=>set('assignments_assignmentDescription',e.target.value)} />
        <select required defaultValue="Assignment" onChange={(e)=>set('assignments_assignmentType',e.target.value)}><option>Assignment</option><option>Quiz</option><option>Exam</option><option>Other</option></select>
        <input required type="number" min="0" placeholder="assignmentScore" onChange={(e)=>set('assignments_assignmentScore',e.target.value)} />
        <select required defaultValue="" onChange={(e)=>set('assignments_classId',e.target.value)}><option value="" disabled>class</option>{classes.map(x=><option key={x._id} value={x._id}>{x.className}</option>)}</select>
        <select required defaultValue="" onChange={(e)=>set('assignments_teacher',e.target.value)}><option value="" disabled>teacher</option>{teachers.map(x=><option key={x._id} value={x._id}>{x.user?.firstName} {x.user?.lastName}</option>)}</select>
        <input required type="date" onChange={(e)=>set('assignments_dueDate',e.target.value)} />
        <label>Assignment PDF (optional) <input type="file" accept="application/pdf" onChange={(e)=>set('assignments_file',e.target.files[0])} /></label>
        <button>Enter Assignment</button>
      </form>
      <ul>{asg.map(a=><li key={a._id}>{a.assignmentName} - {a.class?.className}{a.assignmentFileUrl && <> - <a href={(import.meta.env.VITE_API_URL || 'http://localhost:5000') + '' + a.assignmentFileUrl} target="_blank" rel="noreferrer">PDF</a></>} <button onClick={()=>viewSubs(a._id)}>Submissions</button></li>)}</ul>
      {subs.map(s=><p key={s._id}>{s.student?.user?.firstName} {s.student?.user?.lastName} - {s.status}{s.score != null ? ' - ' + s.score : ''}{s.fileUrl && <> - <a href={(import.meta.env.VITE_API_URL || 'http://localhost:5000') + '' + s.fileUrl} target="_blank" rel="noreferrer">PDF</a></>}</p>)}
    </div>
    <div className="card"><h3>Resource (Notes PDF)</h3>
      <form className="admin-form" onSubmit={createResource}>
        <input required placeholder="resourceName" onChange={(e)=>set('resources_resourceName',e.target.value)} />
        <input placeholder="resourceDescription" onChange={(e)=>set('resources_resourceDescription',e.target.value)} />
        <select defaultValue="" onChange={(e)=>set('resources_classId',e.target.value)}><option value="">Class (all)</option>{classes.map(x=><option key={x._id} value={x._id}>{x.className}</option>)}</select>
        <label>PDF <input required type="file" accept="application/pdf" onChange={(e)=>set('resources_file',e.target.files[0])} /></label>
        <button>Enter Resource</button>
      </form>
      <ul>{res.map(x=><li key={x._id}>{x.resourceName} - {x.class?.className || 'all'} - <a href={x.resourceUrl?.startsWith('/') ? (import.meta.env.VITE_API_URL || 'http://localhost:5000') + '' + x.resourceUrl : x.resourceUrl} target="_blank" rel="noreferrer">PDF</a></li>)}</ul>
    </div>
  </>);
}





















