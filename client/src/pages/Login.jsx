import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';

export default function Login() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [email, setEmail] = useState(localStorage.getItem('newman_email') || '');
  const [savedName] = useState(localStorage.getItem('newman_name') || '');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [now, setNow] = useState(Date.now());
  useEffect(() => { const t = setInterval(() => setNow(Date.now()), 1000); return () => clearInterval(t); }, []);
  const diff = Math.max(0, new Date('2027-01-01T00:00:00').getTime() - now);
  const parts = [[Math.floor(diff/86400000),'Days'],[Math.floor(diff/3600000)%24,'Hrs'],[Math.floor(diff/60000)%60,'Min'],[Math.floor(diff/1000)%60,'Sec']];
  const initial = (savedName[0] || email[0] || 'N').toUpperCase();
  const font = "Inter,system-ui,-apple-system,'Segoe UI',Roboto,sans-serif";
  const field = {display:'flex',alignItems:'center',gap:12,background:'#101f3a',border:'1px solid #24365a',borderRadius:14,padding:'9px 12px',marginBottom:12};
  const input = {background:'transparent',border:0,outline:0,color:'#fff',fontSize:14,fontFamily:font,width:'100%',padding:0};

  const handleSubmit = async (e) => {
    e.preventDefault(); setError(''); setLoading(true);
    try {
      const user = await login(email, password);
      localStorage.setItem('newman_email', email);
      const nm = user.firstName || user.name || user.user?.firstName || user.user?.name || '';
      if (nm) localStorage.setItem('newman_name', nm);
      navigate('/' + user.role);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to sign in. Try again.');
    } finally { setLoading(false); }
  };

  return (
    <div style={{minHeight:'100dvh',background:'#081426',color:'#fff',fontFamily:font}}>
      <style>{`@keyframes nyBlink{from{opacity:.2;transform:scale(.7)}to{opacity:1;transform:scale(1.3)}} input:-webkit-autofill{-webkit-box-shadow:0 0 0 60px #101f3a inset;-webkit-text-fill-color:#fff}`}</style>
      <div style={{background:'linear-gradient(160deg,#1d7ed6,#0b3d91 75%)',padding:'30px 16px 20px',borderRadius:'0 0 28px 28px',textAlign:'center',position:'relative'}}>
        <div style={{position:'absolute',top:0,left:0,right:0,display:'flex',justifyContent:'space-between',padding:'7px 4px'}}>
          {Array.from({length:24}).map((_,i)=><span key={i} style={{width:10,height:10,borderRadius:'50%',background:['#facc15','#ef4444','#22c55e','#38bdf8'][i%4],boxShadow:'0 0 10px 3px '+['#facc15','#ef4444','#22c55e','#38bdf8'][i%4],animation:'nyBlink .7s infinite alternate',animationDelay:(i%6)*0.18+'s'}} />)}
        </div>
        <div style={{background:'#fff',borderRadius:16,padding:'8px 18px',display:'inline-flex',alignItems:'center',gap:10}}>
          <img src="/icon-512.png" alt="Newman" style={{width:38,height:38,objectFit:'contain'}} />
          <span style={{textAlign:'left'}}>
            <span style={{display:'block',color:'#0b3d91',fontSize:20,fontWeight:800,letterSpacing:2,lineHeight:1}}>NEWMAN</span>
            <span style={{display:'block',color:'#334155',fontSize:7,letterSpacing:.5,whiteSpace:'nowrap'}}>SAINT JOHN HENRY NEWMAN SCHOOL</span>
          </span>
        </div>
        <div style={{marginTop:14,color:'#facc15',fontWeight:700,fontSize:15}}>✨ Welcoming 2027, Happy New Year to All ✨</div>
        <div style={{display:'flex',justifyContent:'center',alignItems:'center',gap:6,marginTop:10,fontSize:14}}>
          {parts.map(([v,l],i)=><span key={l} style={{display:'flex',alignItems:'center',gap:6}}>{i>0 && ':'}<span style={{background:'rgba(2,20,50,.65)',border:'1px solid #38bdf8',borderRadius:11,width:52,padding:'5px 0',display:'block'}}><b style={{fontSize:19,display:'block',lineHeight:1.1}}>{v}</b><small style={{color:'#7dd3fc',fontSize:11}}>{l}</small></span></span>)}
        </div>
      </div>
      <div style={{maxWidth:380,margin:'0 auto',padding:'22px'}}>
        <h1 style={{fontSize:21,fontWeight:600,textAlign:'center',margin:0}}>Welcome Back{savedName ? ', ' + savedName : ''}</h1>
        <p style={{fontSize:13,color:'#94a3b8',textAlign:'center',margin:'6px 0 18px'}}>Sign in to Saint John Henry Newman School</p>
        <form onSubmit={handleSubmit}>
          {error && <div style={{background:'rgba(239,68,68,.15)',border:'1px solid #ef4444',color:'#fca5a5',borderRadius:12,padding:10,marginBottom:12,fontSize:13}}>{error}</div>}
          <div style={field}>
            <div style={{width:38,height:38,borderRadius:'50%',background:'linear-gradient(135deg,#38bdf8,#2563eb)',display:'flex',alignItems:'center',justifyContent:'center',fontWeight:700,fontSize:16,flex:'none'}}>{initial}</div>
            <div style={{flex:1,minWidth:0}}>
              <input type="email" placeholder="Enter your email" value={email} onChange={(e)=>setEmail(e.target.value)} required style={input} />
              <small style={{color:'#94a3b8',fontSize:11}}>Catholic Diocese of Kigoma</small>
            </div>
          </div>
          <div style={field}>
            <input type={showPassword ? 'text' : 'password'} placeholder="Password" value={password} onChange={(e)=>setPassword(e.target.value)} required style={{...input,padding:'8px 0'}} />
            <button type="button" onClick={()=>setShowPassword(!showPassword)} style={{background:'none',border:0,color:'#94a3b8',fontSize:16,cursor:'pointer',padding:0}}>&#128065;</button>
          </div>
          <button disabled={loading} style={{width:'100%',border:0,borderRadius:13,padding:13,fontSize:15,fontWeight:600,color:'#fff',background:'linear-gradient(90deg,#1d9bf0,#2563eb)',cursor:'pointer',fontFamily:font,opacity:loading?.6:1}}>{loading ? 'Signing in...' : 'Sign In'}</button>
        </form>
        <p style={{textAlign:'center',color:'#38bdf8',fontSize:13,margin:'16px 0 5px'}}>Forgot Password?</p>
        <p style={{textAlign:'center',color:'#94a3b8',fontSize:13,margin:0}}>Don't have an account? <b style={{color:'#38bdf8'}}>Register</b></p>
        <p style={{textAlign:'center',color:'#64748b',fontSize:10,letterSpacing:2,marginTop:20}}>FAITH &bull; EDUCATION &bull; SERVICE</p>
      </div>
    </div>
  );
}
