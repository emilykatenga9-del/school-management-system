import { useEffect, useState } from 'react';
import api from '../lib/api.js';
export const PROVIDERS = [
  { key:'nmb', name:'NMB Bank', short:'NMB', color:'#003da5', hint:'Namba ya akaunti ya NMB', type:'Akaunti ya Benki' },
  { key:'crdb', name:'CRDB Bank', short:'CRDB', color:'#009444', hint:'Namba ya akaunti ya CRDB', type:'Akaunti ya Benki' },
  { key:'mpesa', name:'M-Pesa', short:'M-Pesa', color:'#e4002b', hint:'Namba ya Vodacom, mf. 0754...', type:'Simu (Vodacom)' },
  { key:'halopesa', name:'HaloPesa', short:'HaloPesa', color:'#f26522', hint:'Namba ya Halotel, mf. 062...', type:'Simu (Halotel)' },
  { key:'tigopesa', name:'Tigo Pesa', short:'Tigo Pesa', color:'#00377b', hint:'Namba ya Tigo, mf. 071...', type:'Simu (Tigo)' },
];
export const providerOf = (k) => PROVIDERS.find(p=>p.key===k) || { name:k, short:k, color:'#334155' };
const fmt = (n) => (n||0).toLocaleString();
const badge = (b) => { const bal=Math.max(b.amount-b.amountPaid,0);
  if (bal<=0) return <span style={{background:'#16a34a',color:'#fff',borderRadius:999,padding:'3px 12px',fontWeight:700}}>✅ Imekamilika (Complete)</span>;
  if (b.amountPaid>0) return <span style={{background:'#d97706',color:'#fff',borderRadius:999,padding:'3px 12px',fontWeight:700}}>🟠 Imelipwa kiasi (Partial)</span>;
  return <span style={{background:'#dc2626',color:'#fff',borderRadius:999,padding:'3px 12px',fontWeight:700}}>🔴 Haijalipwa (Pending)</span>; };

export default function PayBills({ role }) {
  const [bills,setBills]=useState([]); const [controls,setControls]=useState([]); const [txns,setTxns]=useState([]);
  const [open,setOpen]=useState(null); const [provider,setProvider]=useState('mpesa');
  const [amount,setAmount]=useState(''); const [account,setAccount]=useState('');
  const [busy,setBusy]=useState(false); const [notice,setNotice]=useState(''); const [msg,setMsg]=useState(''); const [receipt,setReceipt]=useState(null);
  const load=()=>{ api.get('/'+role+'/payments').then(r=>setBills(r.data.data||[])).catch(()=>{});
                   api.get('/'+role+'/transactions').then(r=>setTxns(r.data.data||[])).catch(()=>{}); };
                   api.get(role==='guardian'?'/guardian/my-students':'/student/control-number').then(r=>setControls(r.data.data||[])).catch(()=>{});
  useEffect(load,[role]);
  const choose=(p)=>{ setProvider(p); const b=bills.find(x=>x.amountPaid<x.amount); if(b){ setNotice(''); start(b); setProvider(p); document.getElementById('bili')?.scrollIntoView({behavior:'smooth'}); } else setNotice('Hakuna bili inayodaiwa kwa sasa. Bili ikitengenezwa na Accountant, gusa njia ya malipo hapa juu kulipa.'); }; const start=(b)=>{ setOpen(b._id); setAmount(Math.max(b.amount-b.amountPaid,0)); setMsg(''); setReceipt(null); };
  const pay=async(b)=>{ setBusy(true); setMsg('');
    try{ const r=await api.post('/'+role+'/payments/'+b._id+'/pay',{ amount:Number(amount), provider, account });
      setReceipt({ ...r.data.data.transaction, bill:b.title }); setOpen(null); setAccount(''); load();
    }catch(e){ setMsg(e.response?.data?.message||e.message); } finally{ setBusy(false); } };
  const totalBilled=bills.reduce((s,b)=>s+(b.amount||0),0);
  const totalPaid=bills.reduce((s,b)=>s+(b.amountPaid||0),0);
  const totalBalance=Math.max(totalBilled-totalPaid,0);
  const done=bills.filter(b=>b.amountPaid>=b.amount).length;
  const box=(title,big,small,color)=><div className="module-box"><b>{title}</b><span className="module-big" style={{color:color||'#fff'}}>{big}</span><span>{small}</span></div>;
  const printReceipt=(r)=>{ const w=window.open('','_blank','width=800,height=900'); if(!w){ alert('Ruhusu pop-up ili kuchapisha risiti'); return; }
    const row=(k,v)=>'<tr><td style="padding:8px;border-bottom:1px solid #e2e8f0;color:#475569">'+k+'</td><td style="padding:8px;border-bottom:1px solid #e2e8f0;font-weight:700;text-align:right">'+(v||'-')+'</td></tr>';
    w.document.write('<html><head><title>Risiti '+(r.receiptNo||'')+'</title></head><body style="font-family:Arial,sans-serif;margin:40px;color:#0f172a">'
    +'<div style="max-width:640px;margin:auto;border:2px solid #0f172a;border-radius:16px;padding:28px">'
    +'<h1 style="text-align:center;margin:0">RISITI YA MALIPO</h1><p style="text-align:center;color:#475569;margin:6px 0 20px">School Management System</p>'
    +'<div style="text-align:center;background:#dcfce7;border-radius:12px;padding:16px;margin-bottom:20px"><div style="color:#166534">Kiasi Kilicholipwa</div><div style="font-size:32px;font-weight:800;color:#14532d">'+fmt(r.amount)+' '+(r.currency||'TZS')+'</div></div>'
    +'<table style="width:100%;border-collapse:collapse">'
    +row('Namba ya Risiti',r.receiptNo)+row('Bili',r.bill||r.payment?.title)+row('Mwanafunzi',controls[0]?.name)+row('Control Number',r.controlNumber||controls[0]?.controlNumber)
    +row('Njia ya Malipo',providerOf(r.provider).name)+row('Akaunti / Simu',r.account)+row('Reference',r.reference)
    +row('Aliyelipa',(r.payerName||'')+(r.payerRole?' ('+(r.payerRole==='guardian'?'Mzazi':'Mwanafunzi')+')':''))+row('Tarehe',new Date(r.paidAt).toLocaleString())
    +'</table><p style="text-align:center;color:#64748b;margin-top:24px">Asante kwa malipo yako. Hifadhi risiti hii kama uthibitisho.</p></div>'
    +'<script>window.onload=()=>window.print()<\/script></body></html>'); w.document.close(); };
  return <div>
    <div className="module-grid">
      {box('Deni Lililobaki', fmt(totalBalance)+' TZS', totalBalance<=0&&bills.length>0?'✅ Hakuna deni, umekamilisha':'Bili '+(bills.length-done)+' bado hazijakamilika', totalBalance>0?'#f87171':'#4ade80')}
      {box('Jumla ya Bili', fmt(totalBilled)+' TZS', bills.length+' bili')}
      {box('Kilicholipwa', fmt(totalPaid)+' TZS', done+' bili zimekamilika', '#4ade80')}
      {PROVIDERS.map(p=><button key={p.key} onClick={()=>choose(p.key)} className="module-box" style={{textAlign:'left',cursor:'pointer',border:'2px solid '+p.color}} title={'Lipa kwa '+p.name}><span style={{background:p.color,color:'#fff',borderRadius:6,padding:'2px 8px',fontWeight:800}}>{p.short}</span><span className="module-big" style={{color:'#fff'}}>{fmt(txns.filter(t=>t.provider===p.key).reduce((s,t)=>s+t.amount,0))}</span><span>{txns.filter(t=>t.provider===p.key).length} malipo</span><span style={{color:'#38bdf8',fontWeight:700}}>👆 Gusa kulipa kwa {p.short}</span></button>)}
    </div>
        <div className="card" style={{border:'2px solid #0f172a'}}>
      <h3 className="card-title">🔐 Control Number {role==='guardian' ? 'za Watoto Wangu' : 'Yangu'}</h3>
      {controls.length===0 ? <p className="muted">Inapakia...</p> : controls.map((c,i)=>{ const nm=c.name||((c.user?.firstName||'')+' '+(c.user?.lastName||'')).trim(); return <p key={i} style={{margin:'8px 0'}}><b>{nm}</b><br/>
        {c.controlNumber ? <><span style={{background:'#0f172a',color:'#facc15',borderRadius:8,padding:'8px 14px',fontWeight:800,letterSpacing:2,fontSize:18}}>{c.controlNumber}</span>{' '}
        <button className="btn" onClick={()=>navigator.clipboard?.writeText(c.controlNumber)}>📋 Nakili</button></>
        : <span className="muted">Bado haijatengenezwa, wasiliana na mhasibu.</span>}</p>; })}
      <p className="muted">Tumia namba hii kila unapolipa. Ni yako peke yako, usiishirikishe na mtu mwingine.</p>
    </div>{receipt && <div className="card" style={{border:'2px solid #16a34a'}}>
      <h3 className="card-title">✅ Malipo Yamepokelewa: Risiti {receipt.receiptNo}</h3>
      <p><b>{receipt.bill}</b></p>
      <p>Kiasi: <b>{fmt(receipt.amount)} {receipt.currency}</b> kupitia <b>{providerOf(receipt.provider).name}</b> ({receipt.account})</p>
      <p>Reference: {receipt.reference} | Aliyelipa: {receipt.payerName} ({receipt.payerRole==='guardian'?'Mzazi':'Mwanafunzi'})</p>
      <p className="muted">{new Date(receipt.paidAt).toLocaleString()}</p>
      <button className="btn" onClick={()=>printReceipt(receipt)}>🖨️ Chapisha Risiti</button>
    </div>}
    {notice && <div className="card" style={{border:'2px solid #d97706'}}><p style={{margin:0}}>⚠️ {notice}</p></div>}<div className="card" id="bili"><h3 className="card-title">Bili Zangu ({bills.length})</h3>
      {bills.length===0 && <p className="muted">Hakuna bili bado.</p>}
      {bills.map(b=>{ const bal=Math.max(b.amount-b.amountPaid,0); const pct=b.amount?Math.min(100,Math.round(b.amountPaid/b.amount*100)):0;
        return <div key={b._id} style={{borderBottom:'1px solid #e2e8f0',padding:'12px 0'}}>
        <b>{b.title}</b> <span className="muted">({b.purpose}{b.term?' | '+b.term:''}{b.academicYear?' '+b.academicYear:''})</span> {badge(b)}
        {b.student?.user && <p style={{margin:'2px 0'}}>Mwanafunzi: {b.student.user.firstName} {b.student.user.lastName}</p>}
        {(b.student?.controlNumber || b.controlNumber) ? <p style={{margin:'6px 0'}}><span style={{background:'#0f172a',color:'#facc15',borderRadius:8,padding:'6px 12px',fontWeight:800,letterSpacing:1}}>Control Number: {(b.student?.controlNumber || b.controlNumber)}</span> <button className="btn" onClick={()=>navigator.clipboard?.writeText((b.student?.controlNumber || b.controlNumber))}>📋 Nakili</button></p> : <p className="muted">Control number haijawekwa bado, wasiliana na mhasibu.</p>}
        <p style={{margin:'4px 0'}}>Jumla {fmt(b.amount)} | Imelipwa {fmt(b.amountPaid)} | <b style={{color:bal>0?'#dc2626':'#16a34a'}}>Deni lililobaki {fmt(bal)} TZS</b>{b.dueDate?' | Mwisho: '+new Date(b.dueDate).toLocaleDateString():''}</p>
        <div style={{background:'#e2e8f0',borderRadius:999,height:10,overflow:'hidden',margin:'6px 0'}}><div style={{width:pct+'%',height:'100%',background:bal<=0?'#16a34a':'#2563eb'}}/></div>
        <small className="muted">{pct}% imelipwa</small>
        {bal>0 && open!==b._id && <div style={{marginTop:8}}><button className="btn" onClick={()=>start(b)}>💳 Lipa Sasa</button></div>}
        {open===b._id && <div style={{background:'#f8fafc',padding:14,borderRadius:12,marginTop:10}}>
          <p style={{marginTop:0,color:'#0f172a'}}><b>Chagua njia ya malipo:</b></p>
          {(b.student?.controlNumber || b.controlNumber) && <p style={{color:'#0f172a'}}>Tumia <b>Control Number {(b.student?.controlNumber || b.controlNumber)}</b> unapolipa.</p>}
          <div style={{display:'flex',gap:10,flexWrap:'wrap'}}>
            {PROVIDERS.map(p=><button key={p.key} onClick={()=>setProvider(p.key)} style={{border:provider===p.key?'3px solid '+p.color:'1px solid #cbd5e1',background:'#fff',borderRadius:12,padding:'10px 14px',cursor:'pointer',textAlign:'center',minWidth:104}}>
              <span style={{display:'block',background:p.color,color:'#fff',fontWeight:800,borderRadius:8,padding:'6px 8px'}}>{p.short}</span>
              <small style={{color:'#334155'}}>{p.type}</small></button>)}
          </div>
          <div style={{display:'flex',gap:10,flexWrap:'wrap',marginTop:12,color:'#0f172a'}}>
            <label>Kiasi (TZS)<br/><input type="number" value={amount} max={bal} min="1" onChange={e=>setAmount(e.target.value)} style={{padding:10,borderRadius:8,border:'1px solid #cbd5e1'}}/></label>
            <label>{providerOf(provider).hint}<br/><input value={account} onChange={e=>setAccount(e.target.value)} placeholder={providerOf(provider).hint} style={{padding:10,borderRadius:8,border:'1px solid #cbd5e1',minWidth:220}}/></label>
          </div>
          {msg && <p style={{color:'#dc2626'}}>{msg}</p>}
          <div style={{marginTop:12,display:'flex',gap:10}}>
            <button className="btn" disabled={busy} onClick={()=>pay(b)}>{busy?'Inatuma...':'Thibitisha Malipo ya '+fmt(Number(amount)||0)+' TZS'}</button>
            <button className="btn" onClick={()=>setOpen(null)}>Ghairi</button>
          </div>
        </div>}
      </div>; })}
    </div>
    <div className="card"><h3 className="card-title">Historia ya Malipo ({txns.length})</h3>
      {txns.length===0 && <p className="muted">Hakuna malipo yaliyofanyika bado.</p>}
      {txns.map(t=><div key={t._id} style={{borderBottom:'1px solid #e2e8f0',padding:'8px 0',display:'flex',justifyContent:'space-between',flexWrap:'wrap',gap:8}}>
        <span><b>{fmt(t.amount)} TZS</b> | {t.payment?.title||'Bili'} | <span style={{background:providerOf(t.provider).color,color:'#fff',borderRadius:6,padding:'2px 8px',fontWeight:700}}>{providerOf(t.provider).short}</span> {t.account}</span>
        <span className="muted">{t.receiptNo} | {new Date(t.paidAt).toLocaleDateString()} <button className="btn" onClick={()=>printReceipt(t)}>🖨️ Risiti</button></span>
      </div>)}
    </div>
  </div>;
}





