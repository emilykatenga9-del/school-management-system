import { useEffect, useState } from 'react';
import api from '../lib/api.js';

const grid = { display:'grid', gridTemplateColumns:'repeat(auto-fit,minmax(220px,1fr))', gap:14, marginTop:14 };
const lbl = { display:'block', fontSize:13, fontWeight:600, marginBottom:6, color:'#cbd5e1' };
const full = { gridColumn:'1 / -1' };

export default function TeacherForms() {
  const [classes, setClasses] = useState([]);
  const [msg, setMsg] = useState('');
  const [f, setF] = useState({ lessons_durationMinutes:'40', lessons_scheduledAt:new Date(Date.now()-new Date().getTimezoneOffset()*60000).toISOString().slice(0,16), assignments_assignmentType:'Assignment' });
  const set = (k,v) => setF(x => ({ ...x, [k]:v }));
  useEffect(() => { api.get('/teacher/my-classes').then(r => setClasses(r.data.data || [])).catch(() => {}); }, []);

  const create = async (e, path, fields) => {
    e.preventDefault(); setMsg('');
    const body = {}; fields.forEach(k => { body[k] = f[path+'_'+k]; });
    if (body.durationMinutes) body.durationMinutes = Number(body.durationMinutes);
    if (body.assignmentScore) body.assignmentScore = Number(body.assignmentScore);
    try {
      if (path==='assignments' || path==='resources') {
        const fd = new FormData();
        Object.entries(body).forEach(([k,v]) => { if (v!==undefined && v!=='') fd.append(k,v); });
        if (f[path+'_file']) fd.append('file', f[path+'_file']);
        await api.post('/teacher/'+path, fd);
      } else await api.post('/teacher/'+path, body);
      setMsg(path==='lessons' ? '✅ Reports has been sent kwa Academic na Mkuu students of Shule. Asante.' : '✅ '+path+' has been added.');
      e.target.reset();
    } catch (err) { setMsg('Error: ' + (err.response?.data?.message || err.message)); }
  };

  const classSelect = (path) => (
    <div><label style={lbl}>Class</label>
      <select required defaultValue="" onChange={e=>set(path+'_classId', e.target.value)} style={{width:'100%',boxSizing:'border-box'}}>
        <option value="" disabled>Select class</option>
        {classes.map(c => <option key={c._id} value={c._id} style={{color:'#0f172a',background:'#fff'}}>{c.className}{c.stream ? ' '+c.stream : ''}</option>)}
      </select>
      {classes.length===0 && <small style={{color:'#f87171'}}>Huna darasa ulilopangiwa bado. Mwambie Academic akupangie.</small>}
    </div>
  );
  const field = (label, node, wide) => <div style={wide?full:undefined}><label style={lbl}>{label}</label>{node}</div>;
  const inp = (props) => <input {...props} style={{width:'100%',boxSizing:'border-box'}} />;

  return (<>
    <style>{".admin-form input,.admin-form select{width:100%;box-sizing:border-box;min-width:0}.admin-form>div{min-width:0}"}</style>
    {msg && <div className="card"><p><b>{msg}</b></p></div>}

    <div className="card"><h3 className="card-title">Reports ya Kufundisha</h3>
      <p className="muted">Andika ulichofundisha leo. Reports inaenda kwa Academic na Mkuu students of Shule.</p>
      <form className="admin-form" style={grid} onSubmit={e=>create(e,'lessons',['title','subject','classId','scheduledAt','durationMinutes','teacherNotes'])}>
        {field('Subject', inp({required:true, placeholder:'Mfano: Hisabati', list:'masomo', onChange:e=>set('lessons_subject',e.target.value)}))}
        <datalist id="masomo"><option value="Hisabati"/><option value="Kiswahili"/><option value="English"/><option value="Sayansi"/><option value="Jiografia"/><option value="Historia"/><option value="Biolojia"/><option value="Kemia"/><option value="Fizikia"/><option value="Uraia"/></datalist>
        {field('Topic uliyofundisha', inp({required:true, placeholder:'Mfano: Sehemu na asilimia', onChange:e=>set('lessons_title',e.target.value)}))}
        {classSelect('lessons')}
        {field('Date na saa uliyofundisha', inp({required:true, type:'datetime-local', defaultValue:f.lessons_scheduledAt, onChange:e=>set('lessons_scheduledAt',e.target.value)}))}
        {field('Muda students of kipindi', <select required defaultValue="40" onChange={e=>set('lessons_durationMinutes',e.target.value)} style={{width:'100%',boxSizing:'border-box'}}><option value="40">Kipindi 1 (dakika 40)</option><option value="80">Vipindi 2 (dakika 80)</option><option value="120">Vipindi 3 (dakika 120)</option></select>)}
        {field('Description (optional)', inp({placeholder:'Students wameelewa? Changamoto gani?', onChange:e=>set('lessons_teacherNotes',e.target.value)}), true)}
        <button style={{...full, padding:'12px', fontSize:15}}>Send Reports</button>
      </form>
    </div>

    <div className="card"><h3 className="card-title">Enter Assignment</h3>
      <form className="admin-form" style={grid} onSubmit={e=>create(e,'assignments',['assignmentName','assignmentDescription','assignmentType','assignmentScore','classId','dueDate'])}>
        {field('Name la assignment', inp({required:true, placeholder:'Mfano: Mazoezi ya sura ya 3', onChange:e=>set('assignments_assignmentName',e.target.value)}))}
        {field('Aina', <select required defaultValue="Assignment" onChange={e=>set('assignments_assignmentType',e.target.value)} style={{width:'100%',boxSizing:'border-box'}}><option>Assignment</option><option>Quiz</option><option>Exam</option><option>Other</option></select>)}
        {field('Marks za jumla', inp({required:true, type:'number', min:'0', placeholder:'Mfano: 20', onChange:e=>set('assignments_assignmentScore',e.target.value)}))}
        {classSelect('assignments')}
        {field('Date ya mwisho', inp({required:true, type:'date', onChange:e=>set('assignments_dueDate',e.target.value)}))}
        {field('Description', inp({required:true, placeholder:'Students wafanye nini?', onChange:e=>set('assignments_assignmentDescription',e.target.value)}), true)}
        {field('Assignment PDF (optional)', inp({type:'file', accept:'application/pdf', onChange:e=>set('assignments_file',e.target.files[0])}), true)}
        <button style={{...full, padding:'12px', fontSize:15}}>Enter Assignment</button>
      </form>
    </div>

    <div className="card"><h3 className="card-title">Enter Homework</h3>
      <form className="admin-form" style={grid} onSubmit={e=>create(e,'homeworks',['title','subject','classId','dueDate','instructions'])}>
        {field('Name', inp({required:true, placeholder:'Mfano: Homework ya Hisabati', onChange:e=>set('homeworks_title',e.target.value)}))}
        {field('Subject', inp({required:true, placeholder:'Mfano: Hisabati', onChange:e=>set('homeworks_subject',e.target.value)}))}
        {classSelect('homeworks')}
        {field('Date ya mwisho', inp({required:true, type:'date', onChange:e=>set('homeworks_dueDate',e.target.value)}))}
        {field('Maelekezo', inp({required:true, placeholder:'Wafanye kurasa gani?', onChange:e=>set('homeworks_instructions',e.target.value)}), true)}
        <button style={{...full, padding:'12px', fontSize:15}}>Enter Homework</button>
      </form>
    </div>

    <div className="card"><h3 className="card-title">Enter Resource (Notes PDF)</h3>
      <form className="admin-form" style={grid} onSubmit={e=>create(e,'resources',['resourceName','resourceDescription','classId'])}>
        {field('Name la notes', inp({required:true, placeholder:'Mfano: Notes za Sehemu', onChange:e=>set('resources_resourceName',e.target.value)}))}
        {classSelect('resources')}
        {field('Description (optional)', inp({placeholder:'Notes hizi ni za nini?', onChange:e=>set('resources_resourceDescription',e.target.value)}), true)}
        {field('PDF', inp({required:true, type:'file', accept:'application/pdf', onChange:e=>set('resources_file',e.target.files[0])}), true)}
        <button style={{...full, padding:'12px', fontSize:15}}>Enter Resource</button>
      </form>
    </div>
  </>);
}








