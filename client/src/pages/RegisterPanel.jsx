import { useEffect, useState } from 'react';
import api from '../lib/api.js';
const TYPES=[['students','🎓 Student'],['guardians','👨‍👩‍👧 Parent / Guardian'],['teachers','👩‍🏫 Teacher'],['staff','🧑‍💼 Mfanyakazi']];
const inp={padding:10,borderRadius:8,border:'1px solid #cbd5e1',width:'100%'};
export default function RegisterPanel({ role }) {
  const [type,setType]=useState('students'); const [msg,setMsg]=useState(''); const [busy,setBusy]=useState(false);
  const [classes,setClasses]=useState([]); const [newG,setNewG]=useState(false); const [guardians,setGuardians]=useState([]);
  useEffect(()=>{ api.get('/'+role+'/classes').then(r=>setClasses(r.data.data||[])).catch(()=>{});
                  api.get('/'+role+'/guardians').then(r=>setGuardians(r.data.data||[])).catch(()=>{}); },[role]);
  const submit=async(e)=>{ e.preventDefault(); setBusy(true); setMsg('');
    const f=Object.fromEntries(new FormData(e.target).entries()); const g={}; Object.keys(f).filter(k=>k.startsWith('g_')).forEach(k=>{ g[k.slice(2)]=f[k]; delete f[k]; });
    Object.keys(f).forEach(k=>{ if(f[k]==='') delete f[k]; });
    try{ if(type==='students'&&newG){ const gr=await api.post('/'+role+'/guardians',g); f.guardian=gr.data.data._id; } const r=await api.post('/'+role+'/'+type,f);
      setMsg('✅ Amesajiliwa: '+f.firstName+' '+f.lastName+' ('+f.email+'). Password yake ni ile uliyoweka.');
      e.target.reset(); setNewG(false);
      if(type==='guardians') api.get('/'+role+'/guardians').then(r=>setGuardians(r.data.data||[])).catch(()=>{});
    }catch(err){ setMsg('❌ '+(err.response?.data?.message||err.message)); } finally{ setBusy(false); } };
  const F=({name,label,...p})=><label style={{display:'block'}}>{label}<input name={name} style={inp} {...p}/></label>;
  return <div className="card"><h3 className="card-title">Registration New</h3>
    <div style={{display:'flex',gap:10,flexWrap:'wrap',marginBottom:16}}>
      {TYPES.map(([k,l])=><button key={k} onClick={()=>{setType(k);setMsg('');}} className="btn" style={{opacity:type===k?1:0.55}}>{l}</button>)}
    </div>
    <form onSubmit={submit} style={{display:'grid',gridTemplateColumns:'repeat(auto-fit,minmax(210px,1fr))',gap:12}}>
      <F name="firstName" label="First name *" required/>
      <F name="lastName" label="Last name *" required/>
      <F name="email" label="Email *" type="email" required placeholder="mf. juma@school.ac.tz"/>
      <F name="password" label="Initial password * (8+ characters)" required minLength={8} placeholder="e.g. Juma@123"/>
      <label>Jinsia<select name="gender" style={inp}><option value="">Select</option><option value="male">Kiume</option><option value="female">Kike</option></select></label>
      <F name="phone" label="Phone number" placeholder="07..."/>
      <F name="dateOfBirth" label="Date of birth" type="date"/>
      {type==='students'&&<>
        <label>Class<select name="classId" style={inp}><option value="">Bila darasa</option>{classes.map(c=><option key={c._id} value={c._id}>{c.className}</option>)}</select></label>
        <label>Parent / Guardian<select name="guardian" style={inp} onChange={e=>setNewG(e.target.value==='new')}><option value="">No parent</option><option value="new">➕ Register a new parent here</option>{guardians.map(g=><option key={g._id} value={g._id}>{g.user?.firstName} {g.user?.lastName}</option>)}</select></label>
        <F name="emergencyContact" label="Emergency number *" required placeholder="07..."/>
        {newG&&<><F name="g_firstName" label="Parent: First name *" required/><F name="g_lastName" label="Parent: Last name *" required/><F name="g_email" label="Parent: Email *" type="email" required/><F name="g_password" label="Parent: Password * (8+)" required minLength={8}/><F name="g_phone" label="Parent: Phone"/></>}
      </>}
      {type==='teachers'&&<>
        <F name="qualificationTitle" label="Sifa / Shahada" placeholder="mf. BEd, Diploma"/>
        <F name="qualificationDocument" label="Certificate number/name *" required placeholder="e.g. Teaching Certificate 2020"/>
      </>}
      {type==='staff'&&<label>Assignment *<select name="role" style={inp} required>
        <option value="academic">Academic Head (Academic)</option>
        <option value="accountant">Accountant (Accountant)</option>
        <option value="registrar">Registrar</option></select></label>}
      <div style={{alignSelf:'end'}}><button className="btn" disabled={busy} style={{width:'100%'}}>{busy?'Inasajili...':'✅ Register'}</button></div>
    </form>
    {msg&&<p style={{marginTop:14}}>{msg}</p>}
    <p className="muted">The registered person signs in with the email and password you set here.</p>
  </div>;
}














