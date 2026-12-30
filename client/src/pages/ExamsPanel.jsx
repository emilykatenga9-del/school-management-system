import { useEffect, useState } from 'react';
import { FileText } from 'lucide-react';

const STATUS = {
  draft:     ['Rasimu', '#f59e0b'],
  submitted: ['Imetumwa kwa Mkuu', '#3b82f6'],
  published: ['Imepublishwa', '#22c55e'],
  returned:  ['Returned', '#ef4444'],
};
const btn = { padding: '6px 10px', borderRadius: 8, border: '1px solid #cbd5e1', background: '#fff', color: '#1e293b', cursor: 'pointer', fontSize: 12.5, fontWeight: 600, textAlign: 'center', whiteSpace: 'nowrap', textDecoration: 'none', boxSizing: 'border-box' };
const actions = { display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 6, minWidth: 230 };
const btnPrimary = { ...btn, background: '#2563eb', color: '#fff', border: 'none' };
const lbl = { display: 'block', fontSize: 12, fontWeight: 600, marginBottom: 4, opacity: .8 };

export default function ExamsPanel({ mode }) {
  const base = (import.meta.env.VITE_API_URL || 'http://localhost:5000') + '/api/' + (mode === 'admin' ? 'admin' : mode === 'teacher' ? 'teacher' : 'academic');
  const headers = () => ({ 'Content-Type': 'application/json', Authorization: 'Bearer ' + localStorage.getItem(mode === 'admin' ? 'adminToken' : 'token') });
  const [exams, setExams] = useState([]); const [classes, setClasses] = useState([]);
  const [teachers, setTeachers] = useState([]); const [students, setStudents] = useState([]);
  const [f, setF] = useState({ examType: 'midterm', totalMarks: 100, passingMarks: 40, duration: 120 });
  const [sel, setSel] = useState(null); const [marks, setMarks] = useState({}); const [msg, setMsg] = useState('');
  const load = async () => {
    const e = await (await fetch(base + '/exams', { headers: headers() })).json(); setExams(e.data || []);
    if (mode === 'teacher') {
      const cl = await (await fetch(base + '/my-classes', { headers: headers() })).json(); setClasses(cl.data || []);
      const st = await (await fetch(base + '/my-students', { headers: headers() })).json(); setStudents(st.data || []);
    } else if (mode !== 'admin') {
      const cl = await (await fetch(base + '/classes', { headers: headers() })).json(); setClasses(cl.data || []);
      const te = await (await fetch(base + '/teachers', { headers: headers() })).json(); setTeachers(te.data || []);
      const st = await (await fetch(base + '/students', { headers: headers() })).json(); setStudents(st.data || []);
    }
  };
  useEffect(() => { load(); }, []);
  const act = async (path, method, body) => {
    const r = await fetch(base + path, { method, headers: headers(), body: body ? JSON.stringify(body) : undefined });
    const d = await r.json(); setMsg(r.ok ? d.message : 'Error: ' + (d.message || r.status)); load(); return r.ok;
  };
  const create = async (e) => { e.preventDefault(); if (await act('/exams', 'POST', f)) e.target.reset(); };
  const open = (x) => { setSel(x); const m = {}; (x.results || []).forEach(r => { m[r.student?._id || r.student] = r.marksObtained; }); setMarks(m); };
  const saveMarks = () => act('/exams/' + sel._id + '/results', 'PATCH', { results: Object.entries(marks).filter(([, v]) => v !== '').map(([student, v]) => ({ student, marksObtained: Number(v) })) });
  const uploadFile = async (id, kind, file) => {
    if (!file) return;
    const fd = new FormData(); fd.append('file', file);
    const r = await fetch(base + '/exams/' + id + '/' + kind, { method: 'POST', headers: { Authorization: headers().Authorization }, body: fd });
    const d = await r.json(); setMsg(d.message); load();
  };
  const printExamTimetable = () => {
    const rows = [...exams].sort((a,b) => new Date(a.examDate) - new Date(b.examDate)).map(x =>
      '<tr><td>' + new Date(x.examDate).toLocaleDateString('en-GB') + '</td><td>' + x.startTime + ' - ' + x.endTime + '</td><td class="left"><b>' + x.subject + '</b><br><small>' + x.title + '</small></td><td>' + (x.class?.className || '-') + '</td><td>' + (x.venue || '-') + '</td><td>' + (x.invigilator?.user ? x.invigilator.user.firstName + ' ' + x.invigilator.user.lastName : '-') + '</td></tr>').join('');
    const w = window.open('', '_blank');
    w.document.write('<html><head><title>Exam Timetable</title><style>@page{size:A4 portrait;margin:12mm}body{font-family:Arial}h2{text-align:center;margin:0}h3{text-align:center;color:#555;margin:4px 0 14px}table{width:100%;border-collapse:collapse}th,td{border:1px solid #333;padding:7px;text-align:center;font-size:12px}th{background:#1e3a5f;color:#fff}.left{text-align:left}</style></head><body>'
      + '<h2>RATIBA YA MITIHANI</h2><h3>Na wasimamizi students of mitihani (Invigilators)</h3>'
      + '<table><tr><th>Date</th><th>Muda</th><th class="left">Subject</th><th>Class</th><th>Ukumbi</th><th>Msimamizi</th></tr>' + rows + '</table>'
      + '<p style="margin-top:20px;font-size:12px">Academic: __________________ &nbsp;&nbsp; Mkuu students of Shule: __________________</p>'
      + '<script>window.onload=()=>window.print()<\/script></body></html>');
    w.document.close();
  };
  const classStudents = sel ? students.filter(s => (s.class?._id || s.class) === (sel.class?._id || sel.class)) : [];

  return (<div className="card"><style>{".admin-form input,.admin-form select{width:100%;box-sizing:border-box}.admin-form>div{min-width:0}"}</style>
    <div className="card-head"><h3 className="card-title"><FileText size={20} /> Exams & Results</h3><div style={{display:'flex',gap:8,alignItems:'center'}}><span className="badge">{exams.length}</span>{mode === 'academic' && <button style={btn} onClick={printExamTimetable} disabled={!exams.length}>Exam Timetable PDF</button>}</div></div>
    <p className="muted">{mode === 'admin' ? 'Kuona na kupublish tu. Marks huingizwa na walimu students of masomo.' : mode === 'teacher' ? 'Exams ya masomo yako. Ingiza alama za wanafunzi, Academic atazikusanya kwa darasa.' : 'Unda mtihani, mchague mwalimu students of somo, fuatilia alama zinavyoingia, kisha tuma kwa Mkuu apitishe.'}</p>
    {msg && <p className="muted" style={{ marginTop: 8 }}><b>{msg}</b></p>}

    {mode === 'academic' && <form className="admin-form" onSubmit={create} style={{ margin: '16px 0', display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(190px, 1fr))', gap: 14 }}>
      <div><label style={lbl}>Name la Mtihani</label><input required placeholder="Mf. Midterm Hisabati" onChange={e => setF({ ...f, title: e.target.value })} /></div>
      <div><label style={lbl}>Subject</label><input required placeholder="Mf. Mathematics" onChange={e => setF({ ...f, subject: e.target.value })} /></div>
      <div><label style={lbl}>Aina</label><select onChange={e => setF({ ...f, examType: e.target.value })}><option value="midterm">Midterm</option><option value="final">Final</option><option value="quiz">Quiz</option><option value="unit_test">Unit Test</option><option value="other">Other</option></select></div>
      <div><label style={lbl}>Class</label><select required defaultValue="" onChange={e => setF({ ...f, classId: e.target.value })}><option value="" disabled>Select class</option>{classes.map(x => <option key={x._id} value={x._id}>{x.className}</option>)}</select></div>
      <div><label style={lbl}>Teacher</label><select required defaultValue="" onChange={e => setF({ ...f, teacher: e.target.value })}><option value="" disabled>Select teacher</option>{teachers.map(x => <option key={x._id} value={x._id}>{x.user?.firstName} {x.user?.lastName}</option>)}</select></div>
      <div><label style={lbl}>Date</label><input required type="date" onChange={e => setF({ ...f, examDate: e.target.value })} /></div>
      <div><label style={lbl}>Muda students of Kuanza</label><input required type="time" onChange={e => setF({ ...f, startTime: e.target.value })} /></div>
      <div><label style={lbl}>Muda students of Kumaliza</label><input required type="time" onChange={e => setF({ ...f, endTime: e.target.value })} /></div>
      <div><label style={lbl}>Muda (dakika)</label><input type="number" defaultValue={120} onChange={e => setF({ ...f, duration: Number(e.target.value) })} /></div>
      <div><label style={lbl}>Marks za Total</label><input type="number" defaultValue={100} onChange={e => setF({ ...f, totalMarks: Number(e.target.value) })} /></div>
      <div><label style={lbl}>Marks za Kufaulu</label><input type="number" defaultValue={40} onChange={e => setF({ ...f, passingMarks: Number(e.target.value) })} /></div>
      <div style={{ alignSelf: 'end' }}><button style={{ ...btnPrimary, width: '100%', padding: '10px 12px' }}>Tengeneza Mtihani</button></div>
    </form>}

    {exams.length === 0
      ? <div className="empty"><FileText size={34} /><b>No mtihani bado</b><small>{mode === 'admin' ? 'Academic akituma matokeo, yataonekana hapa.' : 'Tengeneza mtihani students of kwanza kwa form iliyo juu.'}</small></div>
      : <table className="data-table"><thead><tr><th>Mtihani</th><th>Subject</th><th>Class</th><th>Date</th><th>Status</th><th>Vitendo</th></tr></thead>
        <tbody>{exams.map(x => { const st = STATUS[x.resultStatus] || STATUS.draft; return <tr key={x._id}>
          <td><b>{x.title}</b></td><td>{x.subject}</td><td>{x.class?.className || '-'}</td>
          <td>{x.examDate ? new Date(x.examDate).toLocaleDateString('en-GB') : '-'}</td>
          <td><span style={{ background: st[1], color: '#fff', padding: '3px 10px', borderRadius: 999, fontSize: 12, fontWeight: 600 }}>{st[0]}</span></td>
          <td><div style={actions}>
            {mode !== 'admin' && <span style={{...btn, gridColumn:'1 / -1', cursor:'default', textAlign:'left'}}>{({not_submitted:'?? Karatasi: haijatumwa',submitted:'?? Karatasi: has been sent, inasubiri Academic',approved:'?? Karatasi: imekubaliwa, tayari kuprint ?',returned:'?? Karatasi: imerudishwa ??'})[x.paperStatus||'not_submitted']}{x.paperStatus==='returned' && x.paperReviewNote ? ' ? '+x.paperReviewNote : ''}</span>}
            {mode === 'teacher' && x.paperStatus !== 'approved' && <>
              <label style={{...btn, display:'inline-block'}}>{x.paperUrl ? 'Change Karatasi PDF' : 'Pakia Karatasi PDF'}<input type="file" accept="application/pdf" hidden onChange={e => uploadFile(x._id, 'paper', e.target.files[0])} /></label>
              {x.paperUrl && <a style={btn} href={(import.meta.env.VITE_API_URL || 'http://localhost:5000') + '' + x.paperUrl} target="_blank" rel="noreferrer">View</a>}
              <label style={{...btn, display:'inline-block'}}>{x.markingSchemeUrl ? 'Change Scheme' : 'Pakia Scheme'}<input type="file" accept="application/pdf" hidden onChange={e => uploadFile(x._id, 'marking-scheme', e.target.files[0])} /></label>
              {x.markingSchemeUrl && <a style={btn} href={(import.meta.env.VITE_API_URL || 'http://localhost:5000') + '' + x.markingSchemeUrl} target="_blank" rel="noreferrer">Scheme</a>}
              {x.paperUrl && x.paperStatus !== 'submitted' && <button style={{...btnPrimary, gridColumn:'1 / -1'}} onClick={() => act('/exams/' + x._id + '/submit-paper', 'PATCH')}>Send kwa Academic (Print)</button>}
            </>}
            {mode === 'academic' && <>
              {x.paperUrl ? <a style={{...btnPrimary, textAlign:'center'}} href={(import.meta.env.VITE_API_URL || 'http://localhost:5000') + '' + x.paperUrl} target="_blank" rel="noreferrer">Fungua / Print Karatasi</a> : <span style={{...btn, cursor:'default'}}>Karatasi haijapakiwa</span>}
              {x.markingSchemeUrl && <a style={btn} href={(import.meta.env.VITE_API_URL || 'http://localhost:5000') + '' + x.markingSchemeUrl} target="_blank" rel="noreferrer">Marking Scheme</a>}
              {x.paperStatus === 'submitted' && <button style={btnPrimary} onClick={() => act('/exams/' + x._id + '/paper-approve', 'PATCH')}>Approve Karatasi</button>}
              {x.paperStatus === 'submitted' && <button style={btn} onClick={() => { const note = prompt('Reason ya kurudisha:'); if (note !== null) act('/exams/' + x._id + '/paper-return', 'PATCH', { note }); }}>Rudisha</button>}
              <select style={{...btn, gridColumn:'1 / -1', textAlign:'left'}} value={x.invigilator?._id || ''} onChange={e => act('/exams/' + x._id, 'PATCH', { invigilator: e.target.value || null })}>
                <option value="">Msimamizi...</option>{teachers.map(t => <option key={t._id} value={t._id}>{t.user?.firstName} {t.user?.lastName}</option>)}
              </select>
            </>}
            {mode === 'teacher' && !['published','submitted'].includes(x.resultStatus) && <button style={{...btnPrimary, gridColumn:'1 / -1'}} onClick={() => open(x)}>Ingiza Marks ({(x.results || []).length})</button>}
            {mode === 'academic' && <span style={{...btn, gridColumn:'1 / -1', cursor:'default'}}>Marks zilizoingia: {(x.results || []).length}</span>}
            {mode === 'academic' && (x.resultStatus === 'draft' || x.resultStatus === 'returned') && <button style={{...btnPrimary, gridColumn:'1 / -1'}} onClick={() => act('/exams/' + x._id + '/submit', 'PATCH')}>Send kwa Mkuu</button>}
            {mode === 'admin' && x.resultStatus === 'submitted' && <><button style={btnPrimary} onClick={() => act('/exams/' + x._id + '/publish', 'PATCH')}>Publish</button><button style={btn} onClick={() => act('/exams/' + x._id + '/return', 'PATCH')}>Rudisha</button></>}
          </div></td></tr>; })}</tbody></table>}

    {sel && mode === 'teacher' && <div style={{ marginTop: 20 }}>
      <h4>Marks: {sel.title} <span className="muted">(jumla {sel.totalMarks}, darasa {sel.class?.className})</span></h4>
      {classStudents.length === 0
        ? <p className="muted">No students kwenye darasa hili.</p>
        : <><table className="data-table"><thead><tr><th>#</th><th>Student</th><th>Marks</th></tr></thead>
          <tbody>{classStudents.map((s, i) => <tr key={s._id}><td>{i + 1}</td>
            <td><b>{s.user?.firstName} {s.user?.lastName}</b></td>
            <td><input type="number" min="0" max={sel.totalMarks} style={{ width: 90, padding: '6px 8px', borderRadius: 8, border: '1px solid #cbd5e1' }}
              value={marks[s._id] ?? ''} onChange={e => setMarks({ ...marks, [s._id]: e.target.value })} /></td></tr>)}</tbody></table>
          <button style={{ ...btnPrimary, marginTop: 12, padding: '10px 18px' }} onClick={saveMarks}>Save Marks</button></>}
    </div>}
  </div>);
}









