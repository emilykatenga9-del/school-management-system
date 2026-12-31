import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Eye, EyeOff, ArrowLeft } from 'lucide-react';

async function post(path, body) {
  const res = await fetch((import.meta.env.VITE_API_URL || 'http://localhost:5000') + '/api/admin' + path, {
    method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body),
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.message || 'Imeshindikana, jaribu tena');
  return data;
}

export default function AdminLogin() {
  const [step, setStep] = useState('login');
  const [email, setEmail] = useState(''); const [password, setPassword] = useState('');
  const [code, setCode] = useState(''); const [resetToken, setResetToken] = useState('');
  const [newPassword, setNewPassword] = useState(''); const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState(''); const [notice, setNotice] = useState(''); const [loading, setLoading] = useState(false);
  const navigate = useNavigate();
  const run = async (fn) => { setError(''); setLoading(true); try { await fn(); } catch (err) { setError(err.message || 'API unreachable.'); } finally { setLoading(false); } };
  const login = (e) => { e.preventDefault(); run(async () => { const data = await post('/login', { email: email.trim(), password }); localStorage.setItem('adminToken', data.token); localStorage.setItem('admin', JSON.stringify(data.admin)); navigate('/admin'); }); };
  const sendCode = (e) => { e.preventDefault(); run(async () => { const data = await post('/forgot-password', { email: email.trim() }); setNotice(data.message); setStep('code'); }); };
  const verifyCode = (e) => { e.preventDefault(); run(async () => { const data = await post('/verify-reset-code', { email: email.trim(), code: code.trim() }); setResetToken(data.resetToken); setNotice('Code accepted. Enter a new password.'); setStep('reset'); }); };
  const savePassword = (e) => { e.preventDefault(); run(async () => { const data = await post('/reset-password', { resetToken, newPassword, confirmPassword }); setPassword(''); setCode(''); setNewPassword(''); setConfirmPassword(''); setNotice(data.message); setStep('login'); }); };
  const backToLogin = () => { setStep('login'); setError(''); setNotice(''); };
  const eye = <button type="button" className="al-eye" aria-label="Show or hide password" onClick={() => setShowPassword(!showPassword)}>{showPassword ? <EyeOff size={18} /> : <Eye size={18} />}</button>;

  return (
    <main className="al-page">
      <style>{`
        .al-page{min-height:100dvh;background:#e8edf5;display:flex;align-items:center;justify-content:center;padding:24px;font-family:Inter,system-ui,sans-serif;box-sizing:border-box}
        .al-card{display:grid;grid-template-columns:1fr 1fr;width:100%;max-width:920px;background:#fff;border-radius:20px;overflow:hidden;box-shadow:0 24px 60px rgba(7,20,38,.25)}
        .al-left{background:linear-gradient(165deg,#0d3570,#071a3a);color:#fff;padding:48px 36px;display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;gap:8px}
        .al-left img{width:92px;height:92px;object-fit:contain;background:#fff;border-radius:50%;padding:10px;box-sizing:border-box}
        .al-cross{color:#d4af37;font-size:24px}
        .al-left h2{font-size:24px;margin:4px 0 0;line-height:1.25}
        .al-motto{color:#d4af37;letter-spacing:3px;font-size:11px;font-weight:700}
        .al-quote{color:#cbd5e1;font-size:13px;font-style:italic;margin-top:18px;line-height:1.6}
        .al-right{padding:48px 40px;display:flex;flex-direction:column;justify-content:center}
        .al-right .al-cross{text-align:center}
        .al-right form{display:flex;flex-direction:column;gap:9px}
        .al-right h1{font-size:24px;color:#0a2a5e;text-align:center;margin:6px 0 14px}
        .al-right label{font-size:13px;font-weight:600;color:#334155}
        .al-right input{width:100%;box-sizing:border-box;border:1px solid #cbd5e1;border-radius:10px;padding:12px;font-size:14px;outline:0;color:#0f172a;background:#fff}
        .al-right input:focus{border-color:#0a2a5e;box-shadow:0 0 0 3px rgba(10,42,94,.12)}
        .al-pass{position:relative}.al-pass input{padding-right:44px}
        .al-eye{position:absolute;right:8px;top:50%;transform:translateY(-50%);background:none;border:0;color:#64748b;cursor:pointer;display:flex}
        .al-btn{border:0;border-radius:10px;padding:13px;background:#0a2a5e;color:#fff;font-size:15px;font-weight:700;cursor:pointer;margin-top:8px}
        .al-btn:disabled{opacity:.6}
        .al-link{background:none;border:0;color:#0a2a5e;font-size:13px;cursor:pointer;display:flex;align-items:center;justify-content:center;gap:5px}
        .al-sub{font-size:13px;color:#64748b;text-align:center;margin:0 0 8px}
        .al-error{background:#fef2f2;border:1px solid #fca5a5;color:#b91c1c;border-radius:10px;padding:9px;font-size:13px;margin:0}
        .al-ok{background:#f0fdf4;border:1px solid #86efac;color:#15803d;border-radius:10px;padding:9px;font-size:13px;margin:0}
        .al-code{text-align:center;font-size:22px!important;letter-spacing:8px}
        @media(max-width:820px){
          .al-page{padding:12px;align-items:flex-start}
          .al-card{grid-template-columns:1fr;max-width:360px;border-radius:16px}
          .al-left{padding:20px 16px 14px;gap:3px}
          .al-left img{width:52px;height:52px;padding:6px}
          .al-left h2{font-size:17px}.al-quote{display:none}.al-cross{font-size:17px}
          .al-right{padding:20px 18px 22px}.al-right h1{font-size:19px;margin-bottom:10px}
        }
      `}</style>
      <div className="al-card">
        <div className="al-left">
          <img src="/icon-512.png" alt="St. John Henry Newman School" />
          <div className="al-cross">✝</div>
          <h2>St. John Henry<br />Newman School</h2>
          <div className="al-motto">FAITH • KNOWLEDGE • SERVICE</div>
          <p className="al-quote">"To live is to change, and to be perfect<br />is to have changed often."<br />— St. John Henry Newman</p>
        </div>
        <div className="al-right">
          <div className="al-cross">✝</div>
          {step === 'login' && (
            <form onSubmit={login}>
              <h1>Admin sign in</h1>
              {notice && <p className="al-ok">{notice}</p>}{error && <p className="al-error">{error}</p>}
              <label>Email</label>
              <input type="email" placeholder="Enter your email" autoComplete="username" autoFocus required value={email} onChange={(e) => setEmail(e.target.value)} />
              <label>Password</label>
              <div className="al-pass"><input type={showPassword ? 'text' : 'password'} placeholder="Enter your password" autoComplete="current-password" required value={password} onChange={(e) => setPassword(e.target.value)} />{eye}</div>
              <button className="al-btn" disabled={loading}>{loading ? 'Inaingia...' : 'Sign In'}</button>
              <button type="button" className="al-link" onClick={() => { setStep('forgot'); setError(''); setNotice(''); }}>Forgot password?</button>
            </form>
          )}
          {step === 'forgot' && (
            <form onSubmit={sendCode}>
              <h1>Forgot password?</h1>
              <p className="al-sub">Enter the admin email. We will send you a 6-digit code to verify it is you.</p>
              {error && <p className="al-error">{error}</p>}
              <label>Email</label>
              <input type="email" autoFocus required value={email} onChange={(e) => setEmail(e.target.value)} />
              <button className="al-btn" disabled={loading}>{loading ? 'Sending...' : 'Send code'}</button>
              <button type="button" className="al-link" onClick={backToLogin}><ArrowLeft size={14} /> Rudi kwenye sign in</button>
            </form>
          )}
          {step === 'code' && (
            <form onSubmit={verifyCode}>
              <h1>Ingiza msimbo</h1>
              <p className="al-sub">{notice} Check the email of <b>{email}</b>. The code is valid for 10 minutes.</p>
              {error && <p className="al-error">{error}</p>}
              <label>6-digit code</label>
              <input className="al-code" inputMode="numeric" autoComplete="one-time-code" maxLength={6} autoFocus required value={code} onChange={(e) => setCode(e.target.value.replace(/\D/g, ''))} />
              <button className="al-btn" disabled={loading || code.length !== 6}>{loading ? 'Verifying...' : 'Verify code'}</button>
              <button type="button" className="al-link" onClick={() => setStep('forgot')}>Did not get it? Send again</button>
            </form>
          )}
          {step === 'reset' && (
            <form onSubmit={savePassword}>
              <h1>New password</h1>
              <p className="al-sub">{notice}</p>
              {error && <p className="al-error">{error}</p>}
              <label>New password</label>
              <div className="al-pass"><input type={showPassword ? 'text' : 'password'} autoComplete="new-password" minLength={8} autoFocus required value={newPassword} onChange={(e) => setNewPassword(e.target.value)} />{eye}</div>
              <label>Repeat new password</label>
              <input type={showPassword ? 'text' : 'password'} autoComplete="new-password" minLength={8} required value={confirmPassword} onChange={(e) => setConfirmPassword(e.target.value)} />
              <button className="al-btn" disabled={loading}>{loading ? 'Saving...' : 'Change password'}</button>
            </form>
          )}
        </div>
      </div>
    </main>
  );
}
