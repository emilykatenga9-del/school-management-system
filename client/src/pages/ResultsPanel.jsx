import { useEffect, useState } from 'react';
import { BarChart3, Printer, FileText } from 'lucide-react';

const base = (import.meta.env.VITE_API_URL || 'http://localhost:5000') + '/api/academic';
const headers = () => ({ 'Content-Type': 'application/json', Authorization: 'Bearer ' + localStorage.getItem('token') });
const lbl = { display: 'block', fontSize: 12, fontWeight: 600, marginBottom: 4, opacity: .8 };
const btn = { padding: '8px 14px', borderRadius: 8, border: '1px solid #cbd5e1', background: '#fff', cursor: 'pointer', fontSize: 13, display: 'inline-flex', gap: 6, alignItems: 'center' };

const gradeOf = (pct) => pct >= 75 ? 'A' : pct >= 65 ? 'B' : pct >= 45 ? 'C' : pct >= 30 ? 'D' : 'F';
const points = { A: 1, B: 2, C: 3, D: 4, F: 5 };
const remark = { A: 'Vizuri sana', B: 'Vizuri', C: 'Wastani', D: 'Dhaifu, ajitahidi', F: 'Amepata chini, aongeze bidii' };
const divisionOf = (pts) => pts <= 17 ? 'I' : pts <= 21 ? 'II' : pts <= 25 ? 'III' : pts <= 33 ? 'IV' : '0';

export default function ResultsPanel() {
  const [classes, setClasses] = useState([]); const [exams, setExams] = useState([]); const [students, setStudents] = useState([]);
  const [classId, setClassId] = useState(''); const [examType, setExamType] = useState('midterm');

  useEffect(() => { (async () => {
    const cl = await (await fetch(base + '/classes', { headers: headers() })).json(); setClasses(cl.data || []);
    const ex = await (await fetch(base + '/exams', { headers: headers() })).json(); setExams(ex.data || []);
    const st = await (await fetch(base + '/students', { headers: headers() })).json(); setStudents(st.data || []);
    const firstExam = (ex.data || [])[0];
    if (firstExam) { setClassId(firstExam.class?._id || firstExam.class); setExamType(firstExam.examType || 'midterm'); }
    else if (cl.data?.[0]) setClassId(cl.data[0]._id);
  })(); }, []);

  const classExams = exams.filter(x => (x.class?._id || x.class) === classId && x.examType === examType);
  const subjects = classExams.map(x => x.subject);
  const classStudents = students.filter(s => (s.class?._id || s.class) === classId);
  const className = classes.find(c => c._id === classId)?.className || '';

  const rows = classStudents.map(s => {
    const marks = classExams.map(x => {
      const r = (x.results || []).find(r => (r.student?._id || r.student) === s._id);
      return r ? { mark: r.marksObtained, pct: Math.round(r.marksObtained / x.totalMarks * 100) } : null;
    });
    const done = marks.filter(Boolean);
    const total = done.reduce((a, m) => a + m.pct, 0);
    const avg = done.length ? Math.round(total / done.length) : 0;
    const best7 = done.map(m => points[gradeOf(m.pct)]).sort((a, b) => a - b).slice(0, 7);
    const pts = best7.length === 7 ? best7.reduce((a, b) => a + b, 0) : null;
    return { s, marks, total, avg, pts, division: pts ? divisionOf(pts) : '-' };
  }).sort((a, b) => b.avg - a.avg).map((r, i) => ({ ...r, position: i + 1 }));

  const head = (title, landscape) => '<html><head><title>' + title + '</title><style>@page{size:A4 ' + (landscape ? 'landscape' : 'portrait') + ';margin:12mm}body{font-family:Arial}h2{text-align:center;margin:0}h3{text-align:center;color:#555;margin:4px 0 14px}table{width:100%;border-collapse:collapse}th,td{border:1px solid #333;padding:6px;text-align:center;font-size:12px}th{background:#1e3a5f;color:#fff}.left{text-align:left}.card{page-break-after:always}.sig{margin-top:28px;display:flex;justify-content:space-between;font-size:12px}</style></head><body>';

  const printBroadsheet = () => {
    const w = window.open('', '_blank');
    w.document.write(head('Broadsheet ' + className, true)
      + '<h2>BROADSHEET YA MATOKEO</h2><h3>' + className + ' â€¢ ' + examType.toUpperCase() + '</h3>'
      + '<table><tr><th>Position</th><th class="left">Student</th>' + subjects.map(s => '<th>' + s + '</th>').join('') + '<th>Total</th><th>Wastani</th><th>Division</th></tr>'
      + rows.map(r => '<tr><td>' + r.position + '</td><td class="left"><b>' + r.s.user?.firstName + ' ' + r.s.user?.lastName + '</b></td>'
        + r.marks.map(m => '<td>' + (m ? m.pct + ' ' + gradeOf(m.pct) : '-') + '</td>').join('')
        + '<td><b>' + r.total + '</b></td><td><b>' + r.avg + '%</b></td><td><b>' + r.division + '</b></td></tr>').join('')
      + '</table><div class="sig"><span>Academic: __________________</span><span>Mkuu students of Shule: __________________</span></div>'
      + '<script>window.onload=()=>window.print()<\/script></body></html>');
    w.document.close();
  };

  const printReports = () => {
    const w = window.open('', '_blank');
    w.document.write(head('Report Cards ' + className, false) + rows.map(r =>
      '<div class="card"><h2>RIPOTI YA MAENDELEO YA MWANAFUNZI</h2><h3>' + examType.toUpperCase() + '</h3>'
      + '<p><b>Name:</b> ' + r.s.user?.firstName + ' ' + r.s.user?.lastName + ' &nbsp; <b>Class:</b> ' + className
      + ' &nbsp; <b>Position:</b> ' + r.position + ' of ' + rows.length + ' &nbsp; <b>Wastani:</b> ' + r.avg + '% &nbsp; <b>Division:</b> ' + r.division + '</p>'
      + '<table><tr><th class="left">Subject</th><th>Marks (%)</th><th>Grade</th><th class="left">Maoni</th></tr>'
      + classExams.map((x, i) => { const m = r.marks[i]; const g = m ? gradeOf(m.pct) : '-';
          return '<tr><td class="left">' + x.subject + '</td><td>' + (m ? m.pct : '-') + '</td><td><b>' + g + '</b></td><td class="left">' + (m ? remark[g] : 'Hakufanya') + '</td></tr>'; }).join('')
      + '</table><div class="sig"><span>Mlezi students of Class: __________________</span><span>Academic: __________________</span><span>Mkuu students of Shule: __________________</span></div></div>'
    ).join('') + '<script>window.onload=()=>window.print()<\/script></body></html>');
    w.document.close();
  };

  return (<div className="card">
    <div className="card-head"><h3 className="card-title"><BarChart3 size={20} /> Results & PDF</h3>
      <div style={{ display: 'flex', gap: 8 }}>
        <button style={btn} onClick={printBroadsheet} disabled={!rows.length || !subjects.length}><Printer size={16} /> Broadsheet PDF</button>
        <button style={btn} onClick={printReports} disabled={!rows.length || !subjects.length}><FileText size={16} /> Report Cards PDF</button>
      </div></div>
    <p className="muted">Select class na aina ya mtihani. Subjects yenye alama yatajipanga yenyewe, na nafasi, wastani na division vitahesabiwa.</p>

    <form className="admin-form" onSubmit={e => e.preventDefault()} style={{ margin: '16px 0', display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(180px,1fr))', gap: 14 }}>
      <div><label style={lbl}>Class</label><select value={classId} onChange={e => setClassId(e.target.value)}>{classes.map(c => <option key={c._id} value={c._id}>{c.className}</option>)}</select></div>
      <div><label style={lbl}>Aina ya Mtihani</label><select value={examType} onChange={e => setExamType(e.target.value)}><option value="midterm">Midterm</option><option value="final">Final</option><option value="quiz">Quiz</option><option value="unit_test">Unit Test</option><option value="other">Other</option></select></div>
    </form>

    {!subjects.length
      ? <div className="empty"><BarChart3 size={34} /><b>No mtihani students of {examType} kwa {className}</b><small>Exams yote iliyopo: {exams.length}. {exams.length ? 'Change darasa au aina hapo juu.' : 'Unda mtihani kwenye menu ya Exams, ingiza alama, ndipo matokeo yataonekana hapa.'}</small></div>
      : <div style={{ overflowX: 'auto' }}><table className="data-table"><thead><tr><th>Position</th><th>Student</th>{subjects.map(s => <th key={s}>{s}</th>)}<th>Total</th><th>Wastani</th><th>Division</th></tr></thead>
        <tbody>{rows.map(r => <tr key={r.s._id}><td><b>{r.position}</b></td><td><b>{r.s.user?.firstName} {r.s.user?.lastName}</b></td>
          {r.marks.map((m, i) => <td key={i}>{m ? m.pct + ' ' + gradeOf(m.pct) : '-'}</td>)}
          <td><b>{r.total}</b></td><td><b>{r.avg}%</b></td><td><b>{r.division}</b></td></tr>)}</tbody></table></div>}
  </div>);
}







