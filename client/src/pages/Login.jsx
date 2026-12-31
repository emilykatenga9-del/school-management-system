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
  const d = Math.floor(diff / 86400000), h = Math.floor(diff / 3600000) % 24, m = Math.floor(diff / 60000) % 60, s = Math.floor(diff / 1000) % 60;
  const initial = (savedName[0] || email[0] || 'N').toUpperCase();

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
    <div className="hl-page">
      <style>{`
        .hl-page{min-height:100dvh;background:#071226;color:#fff;position:relative;overflow:hidden}
        .hl-top{background:linear-gradient(160deg,#1d7ed6,#0b3d91 75%);padding:28px 20px 18px;border-radius:0 0 34px 34px;text-align:center;position:relative}
        .ny-lights{position:absolute;top:0;left:0;right:0;display:flex;justify-content:space-between;padding:8px 4px}
        .ny-lights span{width:11px;height:11px;border-radius:50%;background:#facc15;box-shadow:0 0 12px 4px #facc15;animation:nyBlink .7s infinite alternate}
        .ny-lights span:nth-child(4n+2){background:#ef4444;box-shadow:0 0 12px 4px #ef4444}
        .ny-lights span:nth-child(4n+3){background:#22c55e;box-shadow:0 0 12px 4px #22c55e}
        .ny-lights span:nth-child(4n+4){background:#38bdf8;box-shadow:0 0 12px 4px #38bdf8}
        @keyframes nyBlink{from{opacity:.2;transform:scale(.7)}to{opacity:1;transform:scale(1.3)}}
        .hl-logo{background:#fff;border-radius:20px;padding:10px 24px;display:inline-flex;align-items:center;gap:12px;box-shadow:0 10px 30px rgba(0,0,0,.35)}
        .hl-logo img{width:40px;height:40px;object-fit:contain}
        .hl-logo b{color:#0b3d91;font-size:22px;letter-spacing:2px;display:block;line-height:1}
        .hl-logo small{color:#334155;font-size:9px;letter-spacing:1px}
        .hl-wish{margin-top:12px;color:#facc15;font-weight:800;font-size:17px;text-shadow:0 0 14px rgba(250,204,21,.85)}
        .hl-count{display:flex;justify-content:center;align-items:center;gap:8px;margin-top:14px}
        .hl-box{background:rgba(2,20,50,.65);border:1px solid #38bdf8;border-radius:14px;width:54px;padding:6px 0;box-shadow:0 0 14px rgba(56,189,248,.35)}
        .hl-box b{font-size:21px;display:block;line-height:1}
        .hl-box small{color:#7dd3fc}
        .hl-body{max-width:400px;margin:0 auto;padding:20px 22px}
        .hl-body h1{font-size:26px;margin:0 0 8px}
        .hl-sub{color:#94a3b8;margin:0 0 16px}
        .hl-chip{display:flex;align-items:center;gap:14px;background:#101f3a;border:1px solid #24365a;border-radius:16px;padding:9px 14px;margin-bottom:14px}
        .hl-avatar{width:40px;height:40px;border-radius:50%;background:linear-gradient(135deg,#38bdf8,#2563eb);display:flex;align-items:center;justify-content:center;font-weight:800;font-size:20px;flex:none}
        .hl-chip input{background:none;border:0;outline:0;color:#fff;font-size:16px;width:100%}
        .hl-chip small{color:#94a3b8;display:block;font-size:12px}
        .hl-label{font-weight:700;margin:0 0 10px}
        .hl-field{display:flex;align-items:center;background:#101f3a;border:1px solid #24365a;border-radius:16px;padding:4px 16px;margin-bottom:14px}
        .hl-field input{flex:1;background:none;border:0;outline:0;color:#fff;font-size:16px;padding:10px 0;min-width:0}
        .hl-eye{background:none;border:0;color:#94a3b8;font-size:20px;cursor:pointer}
        .hl-btn{width:100%;border:0;border-radius:16px;padding:13px;font-size:16px;font-weight:800;color:#fff;background:linear-gradient(90deg,#1d9bf0,#2563eb);cursor:pointer}
        .hl-btn:disabled{opacity:.6}
        .hl-forgot{text-align:center;color:#38bdf8;font-weight:700;margin:16px 0 6px}
        .hl-reg{text-align:center;color:#94a3b8}
        .hl-foot{text-align:center;color:#64748b;margin-top:18px;font-size:12px;letter-spacing:2px}
        input:-webkit-autofill{-webkit-box-shadow:0 0 0 60px #101f3a inset;-webkit-text-fill-color:#fff;caret-color:#fff} .hl-error{background:rgba(239,68,68,.15);border:1px solid #ef4444;color:#fca5a5;border-radius:12px;padding:12px;margin-bottom:16px}
              .hl-page{font-size:14px !important}
        .hl-top{padding:26px 14px 16px !important}
        .hl-logo{padding:7px 16px !important}
        .hl-logo img{width:34px !important;height:34px !important}
        .hl-logo b{font-size:19px !important}
        .hl-wish{font-size:15px !important;margin-top:10px !important}
        .hl-count{margin-top:10px !important;gap:6px !important}
        .hl-box{width:50px !important;padding:5px 0 !important;border-radius:11px !important}
        .hl-box b{font-size:19px !important}
        .hl-box small{font-size:11px !important}
        .hl-body{padding:18px 20px !important;max-width:400px !important}
        .hl-body h1{font-size:24px !important;margin-bottom:4px !important}
        .hl-sub{font-size:13px !important;margin-bottom:14px !important}
        .hl-chip{padding:8px 12px !important;margin-bottom:12px !important}
        .hl-avatar{width:36px !important;height:36px !important;font-size:16px !important}
        .hl-chip input{font-size:14px !important;padding:0 !important}
        .hl-chip small{font-size:11px !important}
        .hl-label{font-size:13px !important;margin-bottom:7px !important}
        .hl-field{margin-bottom:12px !important;padding:2px 12px !important}
        .hl-field input{font-size:14px !important;padding:9px 0 !important}
        .hl-eye{font-size:16px !important}
        .hl-btn{padding:12px !important;font-size:15px !important;border-radius:13px !important}
        .hl-forgot{font-size:13px !important;margin:14px 0 5px !important}
        .hl-reg{font-size:13px !important}
        .hl-foot{font-size:10px !important;margin-top:16px !important}        /* heslb-font-v2 */
        .hl-page,.hl-page input,.hl-page button{font-family:Inter,system-ui,-apple-system,'Segoe UI',Roboto,sans-serif !important;font-weight:400 !important}
        .hl-logo{max-width:92% !important}
        .hl-logo b{font-size:20px !important;font-weight:800 !important;white-space:nowrap !important}
        .hl-logo small{font-size:7px !important;white-space:nowrap !important;letter-spacing:.5px !important}
        .hl-wish{font-size:15px !important;font-weight:700 !important}
        .hl-body h1{font-size:21px !important;font-weight:600 !important;text-align:center !important}
        .hl-sub{font-size:13px !important;text-align:center !important}
        .hl-chip input{font-size:14px !important;font-weight:500 !important}
        .hl-label{display:none !important}
        .hl-field input{font-size:14px !important}
        .hl-btn{font-size:15px !important;font-weight:600 !important}
        .hl-forgot,.hl-reg{font-weight:500 !important}        /* heslb-exact-v3 */
        .hl-top{padding:30px 16px 22px !important}
        .hl-logo{width:min(300px,78%) !important;justify-content:center !important;padding:12px 10px !important;border-radius:18px !important}
        .hl-logo img{width:42px !important;height:42px !important}
        .hl-logo b{font-size:24px !important;font-weight:800 !important}
        .hl-logo small{display:none !important}
        .hl-wish{font-size:15px !important;font-weight:700 !important;margin-top:16px !important}
        .hl-box{width:52px !important}
        .hl-body{max-width:420px !important;padding:26px 22px !important}
        .hl-body h1{font-size:20px !important;font-weight:600 !important;text-align:center !important;margin:0 0 6px !important}
        .hl-sub{font-size:13px !important;text-align:center !important;margin:0 0 22px !important}
        .hl-chip{height:64px !important;border-radius:16px !important;padding:0 16px !important;margin-bottom:16px !important;box-sizing:border-box !important}
        .hl-avatar{width:44px !important;height:44px !important;font-size:17px !important;font-weight:700 !important}
        .hl-chip input{font-size:15px !important;font-weight:600 !important}
        .hl-chip small{font-size:12px !important}
        .hl-label{display:none !important}
        .hl-field{height:56px !important;border-radius:16px !important;padding:0 16px !important;margin-bottom:16px !important;box-sizing:border-box !important}
        .hl-field input{font-size:15px !important;padding:0 !important}
        .hl-btn{height:54px !important;border-radius:14px !important;font-size:16px !important;font-weight:600 !important;padding:0 !important}
        .hl-forgot{font-size:14px !important;font-weight:600 !important;margin:20px 0 10px !important}
        .hl-reg{font-size:13px !important}`}</style>
      <div className="hl-top">
        <div className="ny-lights">{Array.from({length:24}).map((_,i)=><span key={i} style={{animationDelay:(i%6)*0.18+'s'}} />)}</div>
        <div className="hl-logo"><img src="/icon-512.png" alt="Newman" /><span><b>NEWMAN</b><small>SAINT JOHN HENRY NEWMAN SCHOOL</small></span></div>
        <div className="hl-wish">✨ Welcoming 2027, Happy New Year to All ✨</div>
        <div className="hl-count">
          <div className="hl-box"><b>{d}</b><small>Days</small></div>:
          <div className="hl-box"><b>{h}</b><small>Hrs</small></div>:
          <div className="hl-box"><b>{m}</b><small>Min</small></div>:
          <div className="hl-box"><b>{s}</b><small>Sec</small></div>
        </div>
      </div>
      <div className="hl-body">
        <h1>Welcome Back{savedName ? ', ' + savedName : ''}</h1>
        <p className="hl-sub">Sign in to Saint John Henry Newman School</p>
        <form onSubmit={handleSubmit}>
          {error && <div className="hl-error">{error}</div>}
          <div className="hl-chip">
            <div className="hl-avatar">{initial}</div>
            <div style={{flex:1,minWidth:0}}><input type="email" placeholder="Enter your email" value={email} onChange={(e)=>setEmail(e.target.value)} required /><small>Catholic Diocese of Kigoma</small></div>
          </div>
          <p className="hl-label">Password</p>
          <div className="hl-field">
            <input type={showPassword ? 'text' : 'password'} placeholder="Password" value={password} onChange={(e)=>setPassword(e.target.value)} required />
            <button type="button" className="hl-eye" onClick={()=>setShowPassword(!showPassword)}>&#128065;</button>
          </div>
          <button className="hl-btn" disabled={loading}>{loading ? 'Signing in...' : 'Sign In →'}</button>
        </form>
        <p className="hl-forgot">Forgot Password?</p>
        <p className="hl-reg">Don't have an account? <b style={{color:'#38bdf8'}}>Register</b></p>
        <p className="hl-foot">FAITH &bull; EDUCATION &bull; SERVICE</p>
      </div>
    </div>
  );
}




