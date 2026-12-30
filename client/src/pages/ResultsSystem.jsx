import { useEffect, useMemo, useState } from 'react';
import { BarChart3, Printer, Save, Users, Heart, PenLine, Trophy, FileText } from 'lucide-react';

const ROMAN = ['I','II','III','IV','V','VI'];
const gradeOf = p => p == null ? '-' : p >= 75 ? 'A' : p >= 65 ? 'B' : p >= 45 ? 'C' : p >= 30 ? 'D' : 'F';
const PTS = { A:1, B:2, C:3, D:4, F:5 };
const REMARK = { A:'Vizuri Sana', B:'Vizuri', C:'Wastani', D:'Dhaifu', F:'Dhaifu Sana' };
const CHAR = [['901','Uongozi'],['902','Ushirikiano'],['903','Heshima'],['904','Kujituma'],['905','Utunzaji'],['906','Usafi'],['907','Michezo'],['908','Sanaa']];
const idOf = x => x?._id || x;
const nameOf = s => ((s.user?.firstName || '') + ' ' + (s.user?.lastName || '')).trim() || 'Student';
const formOf = c => {
  if (!c) return 0;
  if (c.grade >= 1 && c.grade <= 6) return c.grade;
  const t = (c.className + ' ' + (c.classCode || '')).toLowerCase();
  const words = { one:1, two:2, three:3, four:4, five:5, six:6, i:1, ii:2, iii:3, iv:4, v:5, vi:6 };
  const m = t.match(/form\s*([1-6]|one|two|three|four|five|six|iv|iii|ii|vi|i|v)\b/) || t.match(/\bf\s*([1-6])\b/);
  return m ? (words[m[1]] || +m[1]) : 0;
};
const divisionOf = (pts, form) => pts == null ? '-' : form >= 5
  ? (pts <= 9 ? 'I' : pts <= 12 ? 'II' : pts <= 17 ? 'III' : pts <= 19 ? 'IV' : '0')
  : (pts <= 17 ? 'I' : pts <= 21 ? 'II' : pts <= 25 ? 'III' : pts <= 33 ? 'IV' : '0');

export default function ResultsSystem({ mode = 'academic' }) {
  const base = (import.meta.env.VITE_API_URL || 'http://localhost:5000') + '/api/' + mode;
  const headers = () => ({ 'Content-Type':'application/json', Authorization:'Bearer ' + localStorage.getItem('token') });
  const [classes, setClasses] = useState([]); const [exams, setExams] = useState([]); const [students, setStudents] = useState([]);
  const [myId, setMyId] = useState(''); const [form, setForm] = useState(1); const [classId, setClassId] = useState('');
  const [tab, setTab] = useState('general'); const [examId, setExamId] = useState(''); const [marks, setMarks] = useState({});
  const [chars, setChars] = useState({}); const [msg, setMsg] = useState(''); const [loading, setLoading] = useState(true);

  const load = async () => {
    setLoading(true);
    try {
      if (mode === 'teacher') {
        const r = await (await fetch(base + '/results-data', { headers: headers() })).json();
        setClasses(r.data?.classes || []); setExams(r.data?.exams || []); setStudents(r.data?.students || []); setMyId(r.data?.myTeacherId || '');
      } else {
        const [cl, ex, st] = await Promise.all(['classes','exams','students'].map(u => fetch(base + '/' + u, { headers: headers() }).then(r => r.json())));
        setClasses(cl.data || []); setExams(ex.data || []); setStudents(st.data || []);
      }
    } catch { setMsg('Imeshindikana kupakia data. Hakikisha server inafanya kazi.'); }
    setLoading(false);
  };
  useEffect(() => { load(); }, []);

  const formClasses = classes.filter(c => formOf(c) === form);
  useEffect(() => { if (!formClasses.some(c => c._id === classId)) setClassId(formClasses[0]?._id || ''); }, [form, classes]);
  const cls = classes.find(c => c._id === classId);
  const classStudents = useMemo(() => students.filter(s => idOf(s.class) === classId).sort((a,b) => nameOf(a).localeCompare(nameOf(b))), [students, classId]);
  const classExams = exams.filter(x => idOf(x.class) === classId);
  const subjects = [...new Set(classExams.map(x => x.subject))];

  const pctOf = (type, subject, sid) => {
    const x = classExams.find(e => e.examType === type && e.subject === subject);
    const r = x?.results?.find(r => idOf(r.student) === sid);
    return r && !r.isAbsent ? Math.round(r.marksObtained / x.totalMarks * 100) : null;
  };
  const rows = useMemo(() => classStudents.map(s => {
    const cells = subjects.map(sub => {
      const mid = pctOf('midterm', sub, s._id), fin = pctOf('final', sub, s._id);
      const vals = [mid, fin].filter(v => v != null);
      const avg = vals.length ? Math.round(vals.reduce((a,b) => a+b,0) / vals.length) : null;
      return { sub, mid, fin, avg, grade: gradeOf(avg) };
    });
    const done = cells.filter(c => c.avg != null);
    const total = done.reduce((a,c) => a + c.avg, 0);
    const avg = done.length ? Math.round(total / done.length) : 0;
    const need = form >= 5 ? 3 : 7;
    const best = done.map(c => PTS[c.grade]).sort((a,b) => a-b).slice(0, need);
    const pts = best.length === need ? best.reduce((a,b) => a+b,0) : null;
    return { s, cells, total, avg, pts, division: divisionOf(pts, form) };
  }).sort((a,b) => b.avg - a.avg).map((r,i) => ({ ...r, position: i + 1 })), [classStudents, exams, classId, form]);

  const inputExams = classExams.filter(x => x.examType === tab);
  const exam = inputExams.find(x => x._id === examId) || inputExams[0];
  const canEdit = exam && (mode === 'academic' || idOf(exam.teacher) === myId);
  useEffect(() => {
    if (!exam) return; setExamId(exam._id);
    const m = {}; (exam.results || []).forEach(r => { m[idOf(r.student)] = r.isAbsent ? '' : r.marksObtained; });
    setMarks(m);
  }, [exam?._id, tab, classId]);
  useEffect(() => { const c = {}; classStudents.forEach(s => { c[s._id] = s.character || {}; }); setChars(c); }, [classId, students]);

  const saveMarks = async () => {
    const results = classStudents.filter(s => marks[s._id] !== '' && marks[s._id] != null)
      .map(s => ({ student: s._id, marksObtained: Math.min(+marks[s._id] || 0, exam.totalMarks), grade: gradeOf(Math.round((+marks[s._id] || 0) / exam.totalMarks * 100)) }));
    const r = await (await fetch(base + '/exams/' + exam._id + '/results', { method:'PATCH', headers: headers(), body: JSON.stringify({ results }) })).json();
    setMsg(r.success ? 'Marks za ' + exam.subject + ' zhas been saved.' : (r.message || 'Imeshindikana'));
    if (r.success) load();
  };
  const saveChars = async () => {
    for (const s of classStudents) {
      await fetch(base + '/students/' + s._id + '/results-info', { method:'PATCH', headers: headers(), body: JSON.stringify({ character: chars[s._id] || {}, combination: s.combination || '' }) });
    }
    setMsg('Tabia zhas been saved.'); load();
  };
  const saveCombo = async (s, combination) => {
    await fetch(base + '/students/' + s._id + '/results-info', { method:'PATCH', headers: headers(), body: JSON.stringify({ character: s.character || {}, combination }) });
    setMsg('Combination ya ' + nameOf(s) + ' has been saved.'); load();
  };
  const divSummary = ['F','M','Total'].map(g => {
    const list = g === 'Total' ? rows : rows.filter(r => (r.s.user?.gender || '').toUpperCase().startsWith(g));
    return { g: g === 'F' ? 'Wasichana' : g === 'M' ? 'Wavulana' : 'Total', n: list.length,
      d: ['I','II','III','IV','0'].map(d => list.filter(r => r.division === d).length) };
  });
  const analysis = subjects.map(sub => {
    const vals = rows.map(r => r.cells.find(c => c.sub === sub)?.avg).filter(v => v != null);
    const counts = ['A','B','C','D','F'].map(g => vals.filter(v => gradeOf(v) === g).length);
    const avg = vals.length ? Math.round(vals.reduce((a,b) => a+b,0) / vals.length) : 0;
    const pass = vals.length ? Math.round(vals.filter(v => v >= 30).length / vals.length * 100) : 0;
    return { sub, n: vals.length, counts, avg, pass };
  }).sort((a,b) => b.avg - a.avg).map((a,i) => ({ ...a, position: i + 1 }));

  const head = (title, land) => '<html><head><title>' + title + '</title><style>@page{size:A4 ' + (land ? 'landscape' : 'portrait') + ';margin:12mm}body{font-family:Arial}h2,h3{text-align:center;margin:2px}table{width:100%;border-collapse:collapse;margin-top:10px}th,td{border:1px solid #333;padding:5px;text-align:center;font-size:12px}th{background:#1e3a5f;color:#fff}.l{text-align:left}.card{page-break-after:always}.sig{margin-top:26px;display:flex;justify-content:space-between;font-size:12px}</style></head><body>';
  const printGeneral = () => {
    const w = window.open('', '_blank');
    w.document.write(head('General Results', true) + '<h2>GENERAL RESULTS - FORM ' + ROMAN[form-1] + '</h2><h3>' + (cls?.className || '') + '</h3>'
      + '<table><tr><th>Position</th><th class="l">Student</th><th>Jinsia</th>' + subjects.map(s => '<th>' + s + '</th>').join('') + '<th>Total</th><th>Wastani</th><th>Points</th><th>Division</th></tr>'
      + rows.map(r => '<tr><td>' + r.position + '</td><td class="l"><b>' + nameOf(r.s) + '</b></td><td>' + (r.s.user?.gender || '-').toString().charAt(0).toUpperCase() + '</td>'
        + r.cells.map(c => '<td>' + (c.avg != null ? c.avg + ' ' + c.grade : '-') + '</td>').join('')
        + '<td><b>' + r.total + '</b></td><td><b>' + r.avg + '%</b></td><td>' + (r.pts ?? '-') + '</td><td><b>' + r.division + '</b></td></tr>').join('')
      + '</table><table><tr><th class="l">Summary</th><th>Number</th><th>Div I</th><th>Div II</th><th>Div III</th><th>Div IV</th><th>Div 0</th></tr>'
      + divSummary.map(d => '<tr><td class="l">' + d.g + '</td><td>' + d.n + '</td>' + d.d.map(x => '<td>' + x + '</td>').join('') + '</tr>').join('')
      + '</table><div class="sig"><span>Academic: __________________</span><span>Mkuu students of Shule: __________________</span></div><script>window.onload=()=>window.print()<\/script></body></html>');
    w.document.close();
  };
  const printReports = () => {
    const w = window.open('', '_blank');
    w.document.write(head('Report Cards', false) + rows.map(r =>
      '<div class="card"><h2>RIPOTI YA MAENDELEO YA MWANAFUNZI</h2><h3>FORM ' + ROMAN[form-1] + ' - ' + (cls?.className || '') + (r.s.combination ? ' - ' + r.s.combination : '') + '</h3>'
      + '<p><b>Name:</b> ' + nameOf(r.s) + ' &nbsp; <b>Namba:</b> ' + (r.s.controlNumber || '-') + ' &nbsp; <b>Position:</b> ' + r.position + ' of ' + rows.length + ' &nbsp; <b>Wastani:</b> ' + r.avg + '% &nbsp; <b>Division:</b> ' + r.division + (r.pts ? ' (Points ' + r.pts + ')' : '') + '</p>'
      + '<table><tr><th class="l">Subject</th><th>Mid Term</th><th>Term/Annual</th><th>Wastani</th><th>Grade</th><th class="l">Maoni</th></tr>'
      + r.cells.map(c => '<tr><td class="l">' + c.sub + '</td><td>' + (c.mid ?? '-') + '</td><td>' + (c.fin ?? '-') + '</td><td><b>' + (c.avg ?? '-') + '</b></td><td><b>' + c.grade + '</b></td><td class="l">' + (c.avg != null ? REMARK[c.grade] : 'Hakufanya') + '</td></tr>').join('')
      + '</table><table><tr><th class="l">Tabia na Mwenendo</th>' + CHAR.map(c => '<th>' + c[0] + '<br/>' + c[1] + '</th>').join('') + '</tr><tr><td class="l">Grade</td>'
      + CHAR.map(c => '<td><b>' + ((r.s.character || {})[c[0]] || '-') + '</b></td>').join('') + '</tr></table>'
      + '<div class="sig"><span>Mlezi students of Class: __________________</span><span>Academic: __________________</span><span>Mkuu students of Shule: __________________</span></div></div>'
    ).join('') + '<script>window.onload=()=>window.print()<\/script></body></html>');
    w.document.close();
  };

  const btn = on => ({ padding:'8px 12px', borderRadius:8, border:'1px solid #cbd5e1', cursor:'pointer', fontSize:13, background: on ? '#1e3a5f' : '#fff', color: on ? '#fff' : '#111', display:'inline-flex', gap:6, alignItems:'center' });
  const TABS = [['students','Students',Users],['character','Character',Heart],['midterm','Enter Mid Term',PenLine],['final','Enter Term/Annual',PenLine],['general','General Results',BarChart3],['best10','Best 10 & Last 10',Trophy],['analysis','Results Analysis',BarChart3],['report','Report',FileText]];
  const rankTable = list => (
    <div style={{ overflowX:'auto' }}><table className="data-table"><thead><tr><th>Position</th><th>Student</th><th>Jinsia</th><th>Total</th><th>Wastani</th><th>Points</th><th>Division</th></tr></thead>
    <tbody>{list.map(r => <tr key={r.s._id}><td><b>{r.position}</b></td><td><b>{nameOf(r.s)}</b></td><td>{(r.s.user?.gender || '-').toString().charAt(0).toUpperCase()}</td><td>{r.total}</td><td><b>{r.avg}%</b></td><td>{r.pts ?? '-'}</td><td><b>{r.division}</b></td></tr>)}</tbody></table></div>
  );

  if (loading) return <div className="card"><p className="muted">Inapakia matokeo...</p></div>;
  return (
    <div className="card">
      <div className="card-head"><h3 className="card-title"><BarChart3 size={20} /> Results Information System - Form I mpaka VI</h3></div>
      {msg && <p style={{ background:'#ecfdf5', border:'1px solid #6ee7b7', padding:'8px 12px', borderRadius:8, fontSize:13 }}>{msg}</p>}
      <div style={{ display:'flex', gap:8, flexWrap:'wrap', margin:'12px 0' }}>
        {ROMAN.map((r,i) => <button key={r} style={btn(form === i+1)} onClick={() => setForm(i+1)}>FORM {r}</button>)}
        <select value={classId} onChange={e => setClassId(e.target.value)} style={{ padding:'8px 12px', borderRadius:8 }}>
          {formClasses.length ? formClasses.map(c => <option key={c._id} value={c._id}>{c.className}</option>) : <option value="">No class la Form {ROMAN[form-1]}</option>}
        </select>
      </div>
      {!formClasses.length && <div className="empty"><BarChart3 size={34} /><b>No class lililotambuliwa kama Form {ROMAN[form-1]}</b><small>Hakikisha jina la darasa lina Form {ROMAN[form-1]} au grade yake ni {form}.</small></div>}
      <p className="muted" style={{ margin:'4px 0' }}><b>INPUT</b></p>
      <div style={{ display:'flex', gap:8, flexWrap:'wrap' }}>{TABS.slice(0,4).map(([k,l,I]) => <button key={k} style={btn(tab === k)} onClick={() => setTab(k)}><I size={15} />{l}</button>)}</div>
      <p className="muted" style={{ margin:'10px 0 4px' }}><b>OUTPUT</b></p>
      <div style={{ display:'flex', gap:8, flexWrap:'wrap', marginBottom:16 }}>{TABS.slice(4).map(([k,l,I]) => <button key={k} style={btn(tab === k)} onClick={() => setTab(k)}><I size={15} />{l}</button>)}</div>

      {tab === 'students' && (
        <div style={{ overflowX:'auto' }}><table className="data-table"><thead><tr><th>#</th><th>Student</th><th>Jinsia</th><th>Namba</th>{form >= 5 && <th>Combination</th>}</tr></thead>
        <tbody>{classStudents.map((s,i) => <tr key={s._id}><td>{i+1}</td><td><b>{nameOf(s)}</b></td><td>{s.user?.gender || '-'}</td><td>{s.controlNumber || '-'}</td>
          {form >= 5 && <td><input defaultValue={s.combination || ''} placeholder="PCM" style={{ width:90, padding:6 }} onBlur={e => e.target.value !== (s.combination || '') && saveCombo(s, e.target.value.toUpperCase())} /></td>}</tr>)}</tbody></table>
        {!classStudents.length && <p className="muted">No students kwenye darasa hili.</p>}</div>
      )}

      {tab === 'character' && (<>
        <div style={{ overflowX:'auto' }}><table className="data-table"><thead><tr><th>Student</th>{CHAR.map(c => <th key={c[0]}>{c[0]}<br/><small>{c[1]}</small></th>)}</tr></thead>
        <tbody>{classStudents.map(s => <tr key={s._id}><td><b>{nameOf(s)}</b></td>{CHAR.map(c => <td key={c[0]}>
          <select value={(chars[s._id] || {})[c[0]] || ''} onChange={e => setChars({ ...chars, [s._id]: { ...(chars[s._id] || {}), [c[0]]: e.target.value } })}>
            <option value="">-</option>{['A','B','C','D','F'].map(g => <option key={g}>{g}</option>)}</select></td>)}</tr>)}</tbody></table></div>
        <button style={{ ...btn(true), marginTop:12 }} onClick={saveChars}><Save size={15} /> Save Tabia</button>
      </>)}

      {(tab === 'midterm' || tab === 'final') && (!inputExams.length
        ? <div className="empty"><PenLine size={34} /><b>No mtihani students of {tab === 'midterm' ? 'Mid Term' : 'Term/Annual'} kwa {cls?.className}</b><small>Unda mtihani kwenye menu ya Exams kwanza, ndipo uingize alama hapa.</small></div>
        : <>
          <div style={{ display:'flex', gap:8, flexWrap:'wrap', marginBottom:12 }}>
            {inputExams.map(x => <button key={x._id} style={btn(exam?._id === x._id)} onClick={() => setExamId(x._id)}>{x.subject}</button>)}
          </div>
          {!canEdit && <p className="muted">Subject hili si lako, unaweza kuona tu. Select somo unalofundisha ili kuingiza alama.</p>}
          <div style={{ overflowX:'auto' }}><table className="data-table"><thead><tr><th>#</th><th>Student</th><th>Marks / {exam.totalMarks}</th><th>%</th><th>Grade</th></tr></thead>
          <tbody>{classStudents.map((s,i) => { const v = marks[s._id]; const p = v === '' || v == null ? null : Math.round(+v / exam.totalMarks * 100); return (
            <tr key={s._id}><td>{i+1}</td><td><b>{nameOf(s)}</b></td>
            <td><input type="number" min="0" max={exam.totalMarks} disabled={!canEdit} value={v ?? ''} style={{ width:90, padding:6 }}
              onChange={e => setMarks({ ...marks, [s._id]: e.target.value })} /></td>
            <td>{p ?? '-'}</td><td><b>{gradeOf(p)}</b></td></tr>); })}</tbody></table></div>
          {canEdit && <button style={{ ...btn(true), marginTop:12 }} onClick={saveMarks}><Save size={15} /> Save Marks za {exam.subject}</button>}
        </>)}

      {tab === 'general' && (<>
        <button style={{ ...btn(false), marginBottom:12 }} onClick={printGeneral} disabled={!rows.length}><Printer size={15} /> Print General Results</button>
        <div style={{ overflowX:'auto' }}><table className="data-table"><thead><tr><th>Position</th><th>Student</th><th>Jinsia</th>{subjects.map(s => <th key={s}>{s}</th>)}<th>Total</th><th>Wastani</th><th>Points</th><th>Division</th></tr></thead>
        <tbody>{rows.map(r => <tr key={r.s._id}><td><b>{r.position}</b></td><td><b>{nameOf(r.s)}</b></td><td>{(r.s.user?.gender || '-').toString().charAt(0).toUpperCase()}</td>
          {r.cells.map(c => <td key={c.sub}>{c.avg != null ? c.avg + ' ' + c.grade : '-'}</td>)}
          <td><b>{r.total}</b></td><td><b>{r.avg}%</b></td><td>{r.pts ?? '-'}</td><td><b>{r.division}</b></td></tr>)}</tbody></table></div>
        <h4>Summary students of Division</h4>
        <table className="data-table"><thead><tr><th></th><th>Number</th><th>Div I</th><th>Div II</th><th>Div III</th><th>Div IV</th><th>Div 0</th></tr></thead>
        <tbody>{divSummary.map(d => <tr key={d.g}><td><b>{d.g}</b></td><td>{d.n}</td>{d.d.map((x,i) => <td key={i}>{x}</td>)}</tr>)}</tbody></table>
        {!subjects.length && <p className="muted">No masomo yenye mitihani bado kwa darasa hili.</p>}
      </>)}

      {tab === 'best10' && (<><h4>Best 10</h4>{rankTable(rows.slice(0,10))}<h4>Last 10</h4>{rankTable(rows.slice(-10).reverse())}</>)}

      {tab === 'analysis' && (
        <div style={{ overflowX:'auto' }}><table className="data-table"><thead><tr><th>Position</th><th>Subject</th><th>Students</th><th>A</th><th>B</th><th>C</th><th>D</th><th>F</th><th>Wastani</th><th>% Kufaulu</th><th></th></tr></thead>
        <tbody>{analysis.map(a => <tr key={a.sub}><td><b>{a.position}</b></td><td><b>{a.sub}</b></td><td>{a.n}</td>{a.counts.map((x,i) => <td key={i}>{x}</td>)}
          <td><b>{a.avg}%</b></td><td>{a.pass}%</td>
          <td style={{ minWidth:120 }}><div style={{ background:'#e2e8f0', borderRadius:6, height:12 }}><div style={{ width:a.avg + '%', background:'#1e3a5f', height:12, borderRadius:6 }} /></div></td></tr>)}</tbody></table>
        {!analysis.length && <p className="muted">No data ya kuchambua bado.</p>}</div>
      )}

      {tab === 'report' && (<>
        <p className="muted">Reports za wanafunzi wote {rows.length} students of {cls?.className}: masomo, Mid Term, Term/Annual, wastani, grade, maoni, division, nafasi na tabia.</p>
        <button style={btn(true)} onClick={printReports} disabled={!rows.length || !subjects.length}><Printer size={15} /> Print Report Cards</button>
        <div style={{ marginTop:14 }}>{rankTable(rows)}</div>
      </>)}
    </div>
  );
}







