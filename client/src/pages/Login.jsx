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
  const d = Math.floor(diff/86400000), h = Math.floor(diff/3600000)%24, m = Math.floor(diff/60000)%60, s = Math.floor(diff/1000)%60;
  const initials = savedName ? savedName.trim().split(/\s+/).slice(0,2).map(w=>w[0]).join('').toUpperCase() : (email[0] || 'N').toUpperCase();
  const font = "Inter,system-ui,-apple-system,'Segoe UI',Roboto,sans-serif";
  const input = {background:'transparent',border:0,outline:0,color:'#fff',fontSize:13,fontFamily:font,width:'100%',height:'auto',margin:0,padding:0,lineHeight:1.3,boxSizing:'border-box'};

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
    <div style={{minHeight:'100dvh',background:'linear-gradient(165deg,#0e5a7d,#0a2e4a 55%)',color:'#fff',fontFamily:font,position:'relative'}}>
      <style>{`@keyframes nyBlink{from{opacity:.2;transform:scale(.7)}to{opacity:1;transform:scale(1.3)}} input:-webkit-autofill{-webkit-box-shadow:0 0 0 60px #16283d inset;-webkit-text-fill-color:#fff}`}</style>
      <div style={{display:'flex',justifyContent:'space-between',padding:'6px 4px 0'}}>
        {Array.from({length:24}).map((_,i)=><span key={i} style={{width:9,height:9,borderRadius:'50%',background:['#facc15','#ef4444','#22c55e','#38bdf8'][i%4],boxShadow:'0 0 9px 3px '+['#facc15','#ef4444','#22c55e','#38bdf8'][i%4],animation:'nyBlink .7s infinite alternate',animationDelay:(i%6)*0.18+'s'}} />)}
      </div>
      <div style={{maxWidth:420,margin:'0 auto',padding:'14px 22px 0'}}>
        <div style={{display:'flex',alignItems:'center',gap:8}}>
          <img src="/icon-512.png" alt="Newman" style={{width:26,height:26,objectFit:'contain'}} />
          <b style={{fontSize:15,letterSpacing:1}}>NEWMAN</b>
        </div>
        <h1 style={{fontSize:26,fontWeight:600,margin:'26px 0 6px'}}>Sign In</h1>
        <div style={{width:44,height:4,borderRadius:99,background:'#e2e8f0'}} />
        <p style={{color:'#facc15',fontSize:12,fontWeight:700,margin:'12px 0 0'}}>✨ Welcoming 2027, Happy New Year to All · {d}d : {h}h : {m}m : {s}s</p>
      </div>
      <div style={{background:'#101c2e',borderRadius:'26px 26px 0 0',marginTop:20,minHeight:'62dvh'}}>
        <div style={{maxWidth:420,margin:'0 auto',padding:'24px 22px'}}>
          <div style={{background:'#fff',borderRadius:16,padding:'12px 16px',display:'flex',alignItems:'center',justifyContent:'center',gap:10}}>
            <img src="/icon-512.png" alt="Newman" style={{width:36,height:36,objectFit:'contain'}} />
            <span>
              <span style={{display:'block',color:'#0b7ea4',fontSize:22,fontWeight:800,letterSpacing:1,lineHeight:1}}>NEWMAN</span>
              <span style={{display:'block',color:'#334155',fontSize:7,letterSpacing:.5,whiteSpace:'nowrap'}}>SAINT JOHN HENRY NEWMAN SCHOOL</span>
            </span>
          </div>
          <h2 style={{fontSize:19,fontWeight:600,textAlign:'center',margin:'24px 0 4px'}}>Welcome Back</h2>
          <p style={{fontSize:12,color:'#94a3b8',textAlign:'center',margin:'0 0 20px'}}>Enter your password to continue</p>
          <form onSubmit={handleSubmit}>
            {error && <div style={{background:'rgba(239,68,68,.15)',border:'1px solid #ef4444',color:'#fca5a5',borderRadius:12,padding:10,marginBottom:12,fontSize:12}}>{error}</div>}
            <div style={{display:'flex',alignItems:'center',gap:12,background:'#16283d',border:'1px solid #2b425f',borderRadius:16,padding:'10px 14px',marginBottom:12}}>
              <div style={{width:44,height:44,borderRadius:'50%',background:'linear-gradient(135deg,#22b8e6,#0e7fb8)',display:'flex',alignItems:'center',justifyContent:'center',fontWeight:600,fontSize:15,flex:'none'}}>{initials}</div>
              <div style={{flex:1,minWidth:0}}>
                {savedName && <div style={{fontSize:13,fontWeight:600,letterSpacing:.5,whiteSpace:'nowrap',overflow:'hidden',textOverflow:'ellipsis'}}>{savedName.toUpperCase()}</div>}
                <input type="email" placeholder="Enter your email" value={email} onChange={(e)=>setEmail(e.target.value)} required style={{...input,color:savedName?'#94a3b8':'#fff',fontSize:savedName?12:13}} />
              </div>
              <span style={{color:'#38bdf8',fontSize:18,flex:'none'}}>🛡️</span>
            </div>
            <div style={{display:'flex',alignItems:'center',gap:10,background:'#16283d',border:'1px solid #2b425f',borderRadius:16,padding:'4px 14px',marginBottom:16}}>
              <span style={{fontSize:14}}>🔒</span>
              <input type={showPassword ? 'text' : 'password'} placeholder="Password" value={password} onChange={(e)=>setPassword(e.target.value)} required style={{...input,padding:'11px 0'}} />
              <button type="button" onClick={()=>setShowPassword(!showPassword)} style={{background:'none',border:0,color:'#94a3b8',fontSize:15,cursor:'pointer',padding:0}}>👁️</button>
            </div>
            <button disabled={loading} style={{width:'100%',border:0,borderRadius:16,padding:15,fontSize:15,fontWeight:600,color:'#fff',background:'linear-gradient(90deg,#19b5e6,#0e7fb8)',cursor:'pointer',fontFamily:font,opacity:loading?.6:1}}>{loading ? 'Signing in...' : 'Sign In  →'}</button>
          </form>
          <p style={{textAlign:'center',color:'#38bdf8',fontSize:12,margin:'18px 0 5px'}}>Forgot Password?</p>
          <p style={{textAlign:'center',color:'#94a3b8',fontSize:12,margin:0}}>Don't have an account? <b style={{color:'#38bdf8'}}>Register</b></p>
          <p style={{textAlign:'center',color:'#475569',fontSize:9,letterSpacing:2,marginTop:34}}>🔒 NEWMAN · FAITH &bull; EDUCATION &bull; SERVICE</p>
        </div>
      </div>
    </div>
  );
}
