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
  const initials = savedName ? savedName.trim().split(/\s+/).slice(0,2).map(w=>w[0]).join('').toUpperCase() : (email[0] || 'N').toUpperCase();
  const font = "Inter,system-ui,-apple-system,'Segoe UI',Roboto,sans-serif";
  const input = {background:'transparent',border:0,outline:0,color:'#fff',fontSize:13,fontFamily:font,width:'100%',margin:0,padding:0,boxSizing:'border-box'};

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
    <div className="lg-page" style={{fontFamily:font}}>
      <style>{`
        .lg-page{min-height:100dvh;background:radial-gradient(circle at 15% 10%,#1d4e89,#071426 60%);color:#fff;display:flex;align-items:center;justify-content:center;padding:24px}
        .lg-card{display:grid;grid-template-columns:1fr 1fr;width:100%;max-width:860px;border-radius:22px;overflow:hidden;box-shadow:0 24px 60px rgba(0,0,0,.45)}
        .lg-left{background:linear-gradient(160deg,#0a2a5e,#071426);padding:44px 34px;display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;gap:10px}
        .lg-right{background:#0d1526;padding:44px 34px}
        .lg-cap{font-size:84px;line-height:1}
        input:-webkit-autofill{-webkit-box-shadow:0 0 0 60px #16283d inset;-webkit-text-fill-color:#fff}
        @media(max-width:820px){
          .lg-page{padding:12px;align-items:flex-start}
          .lg-card{grid-template-columns:1fr;max-width:340px;border-radius:16px}
          .lg-left{padding:16px 14px 10px;gap:4px}
          .lg-cap{font-size:38px}
          .lg-left h1{font-size:17px!important;margin:2px 0!important}
          .lg-left p{display:none}
          .lg-right{padding:16px 14px 18px}
        }
      `}</style>
      <div className="lg-card">
        <div className="lg-left">
          <img src="/icon-512.png" alt="Newman" style={{width:52,height:52,objectFit:'contain'}} />
          <b style={{fontSize:15,letterSpacing:2}}>NEWMAN</b>
          <span style={{fontSize:8,letterSpacing:1,color:'#93c5fd'}}>SAINT JOHN HENRY NEWMAN SCHOOL</span>
          <div className="lg-cap">🎓</div>
          <h1 style={{fontSize:26,fontWeight:700,margin:'4px 0'}}>Welcome to Newman!</h1>
          <p style={{fontSize:12,color:'#cbd5e1',margin:0}}>Your future starts with what you learn today.</p>
        </div>
        <div className="lg-right">
          <h2 style={{fontSize:20,fontWeight:600,margin:'0 0 4px'}}>Sign In</h2>
          <p style={{fontSize:12,color:'#94a3b8',margin:'0 0 20px'}}>Enter your password to continue</p>
          <form onSubmit={handleSubmit}>
            {error && <div style={{background:'rgba(239,68,68,.15)',border:'1px solid #ef4444',color:'#fca5a5',borderRadius:12,padding:10,marginBottom:12,fontSize:12}}>{error}</div>}
            <div style={{display:'flex',alignItems:'center',gap:12,background:'#16283d',border:'1px solid #2b425f',borderRadius:16,padding:'10px 14px',marginBottom:12}}>
              <div style={{width:44,height:44,borderRadius:'50%',background:'linear-gradient(135deg,#22b8e6,#0e7fb8)',display:'flex',alignItems:'center',justifyContent:'center',fontWeight:600,fontSize:15,flex:'none'}}>{initials}</div>
              <div style={{flex:1,minWidth:0}}>
                {savedName && <div style={{fontSize:13,fontWeight:600,whiteSpace:'nowrap',overflow:'hidden',textOverflow:'ellipsis'}}>{savedName.toUpperCase()}</div>}
                <input type="email" placeholder="Enter your email" value={email} onChange={(e)=>setEmail(e.target.value)} required style={{...input,color:savedName?'#94a3b8':'#fff'}} />
              </div>
              <span style={{fontSize:18,flex:'none'}}>🛡️</span>
            </div>
            <div style={{display:'flex',alignItems:'center',gap:10,background:'#16283d',border:'1px solid #2b425f',borderRadius:16,padding:'4px 14px',marginBottom:16}}>
              <span style={{fontSize:14}}>🔒</span>
              <input type={showPassword ? 'text' : 'password'} placeholder="Password" value={password} onChange={(e)=>setPassword(e.target.value)} required style={{...input,padding:'11px 0'}} />
              <button type="button" onClick={()=>setShowPassword(!showPassword)} style={{background:'none',border:0,color:'#94a3b8',fontSize:15,cursor:'pointer',padding:0}}>👁️</button>
            </div>
            <button disabled={loading} style={{width:'100%',border:0,borderRadius:16,padding:14,fontSize:15,fontWeight:600,color:'#fff',background:'linear-gradient(90deg,#2563eb,#19b5e6)',cursor:'pointer',fontFamily:font,opacity:loading?.6:1}}>{loading ? 'Signing in...' : 'Sign In  →'}</button>
          </form>
          <p style={{textAlign:'center',color:'#38bdf8',fontSize:12,margin:'16px 0 0'}}>Forgot Password?</p>
        </div>
      </div>
    </div>
  );
}
