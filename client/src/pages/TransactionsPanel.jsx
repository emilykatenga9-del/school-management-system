import { useEffect, useState } from 'react';
import api from '../lib/api.js';
import { PROVIDERS, providerOf } from './PayBills.jsx';
const fmt=(n)=>(n||0).toLocaleString();
export default function TransactionsPanel({ role }) {
  const [txns,setTxns]=useState([]); const [filter,setFilter]=useState('all'); const [q,setQ]=useState('');
  useEffect(()=>{ api.get('/'+role+'/transactions').then(r=>setTxns(r.data.data||[])).catch(()=>{}); },[role]);
  const today=new Date().toDateString();
  const shown=txns.filter(t=>(filter==='all'||t.provider===filter) &&
    (t.payerName+' '+(t.student?.user?.firstName||'')+' '+(t.student?.user?.lastName||'')+' '+t.receiptNo+' '+t.account).toLowerCase().includes(q.toLowerCase()));
  const sum=(list)=>list.reduce((s,t)=>s+t.amount,0);
  return <div>
    <div className="module-grid">
      <div className="module-box"><b>Today</b><span className="module-big" style={{color:'#fff'}}>{fmt(sum(txns.filter(t=>new Date(t.paidAt).toDateString()===today)))} TZS</span><span>{txns.filter(t=>new Date(t.paidAt).toDateString()===today).length} payments</span></div>
      <div className="module-box"><b>Total Yote</b><span className="module-big" style={{color:'#fff'}}>{fmt(sum(txns))} TZS</span><span>{txns.length} payments</span></div>
      {PROVIDERS.map(p=><div key={p.key} className="module-box"><span style={{background:p.color,color:'#fff',borderRadius:6,padding:'2px 8px',fontWeight:800}}>{p.short}</span><span className="module-big" style={{color:'#fff'}}>{fmt(sum(txns.filter(t=>t.provider===p.key)))}</span><span>{txns.filter(t=>t.provider===p.key).length} payments</span></div>)}
    </div>
    <div className="card"><h3 className="card-title">Payments Yaliyoingia ({shown.length})</h3>
      <div style={{display:'flex',gap:10,flexWrap:'wrap',marginBottom:12}}>
        <input value={q} onChange={e=>setQ(e.target.value)} placeholder="Search name, receipt, number..." style={{padding:10,borderRadius:8,border:'1px solid #cbd5e1',minWidth:240}}/>
        <select value={filter} onChange={e=>setFilter(e.target.value)} style={{padding:10,borderRadius:8,border:'1px solid #cbd5e1'}}>
          <option value="all">Njia zote</option>{PROVIDERS.map(p=><option key={p.key} value={p.key}>{p.name}</option>)}
        </select>
      </div>
      {shown.length===0 && <p className="muted">No payments yet.</p>}
      {shown.map(t=><div key={t._id} style={{borderBottom:'1px solid #e2e8f0',padding:'10px 0'}}>
        <b>{fmt(t.amount)} TZS</b> <span style={{background:providerOf(t.provider).color,color:'#fff',borderRadius:6,padding:'2px 8px',fontWeight:700}}>{providerOf(t.provider).short}</span>
        <p style={{margin:'4px 0'}}>{t.payment?.title||'Bili'} | Student: {t.student?.user?.firstName} {t.student?.user?.lastName}{t.student?.class?' ('+t.student.class.className+')':''}</p>
        <small className="muted">Aliyelipa: {t.payerName} ({t.payerRole==='guardian'?'Parent':'Student'}) | {t.account} | Receipt {t.receiptNo} | {new Date(t.paidAt).toLocaleString()}</small>
      </div>)}
    </div>
  </div>;
}














