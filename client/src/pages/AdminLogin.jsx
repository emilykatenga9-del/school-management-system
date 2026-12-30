import { useState } from 'react';
import SeasonFX from './SeasonFX.jsx';
import { useNavigate } from 'react-router-dom';
import { Eye, EyeOff, GraduationCap, ArrowLeft } from 'lucide-react';

async function post(path, body) {
  const res = await fetch((import.meta.env.VITE_API_URL || 'http://localhost:5000') + '/api/admin' + path, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.message || 'Imeshindikana, jaribu tena');
  return data;
}

export default function AdminLogin() {
  const [step, setStep] = useState('login');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [code, setCode] = useState('');
  const [resetToken, setResetToken] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const run = async (fn) => {
    setError(''); setLoading(true);
    try { await fn(); }
    catch (err) { setError(err.message || 'API haifikiwi. Hakikisha server inawaka.'); }
    finally { setLoading(false); }
  };

  const login = (e) => { e.preventDefault(); run(async () => {
    const data = await post('/login', { email: email.trim(), password });
    localStorage.setItem('adminToken', data.token);
    localStorage.setItem('admin', JSON.stringify(data.admin));
    navigate('/admin');
  }); };

  const sendCode = (e) => { e.preventDefault(); run(async () => {
    const data = await post('/forgot-password', { email: email.trim() });
    setNotice(data.message); setStep('code');
  }); };

  const verifyCode = (e) => { e.preventDefault(); run(async () => {
    const data = await post('/verify-reset-code', { email: email.trim(), code: code.trim() });
    setResetToken(data.resetToken); setNotice('Msimbo umekubaliwa. Enter password mpya.'); setStep('reset');
  }); };

  const savePassword = (e) => { e.preventDefault(); run(async () => {
    const data = await post('/reset-password', { resetToken, newPassword, confirmPassword });
    setPassword(''); setCode(''); setNewPassword(''); setConfirmPassword('');
    setNotice(data.message); setStep('login');
  }); };

  const backToLogin = () => { setStep('login'); setError(''); setNotice(''); };

  return (
    <main className="admin-login-page"><SeasonFX />
      <div className="admin-login-card">
        <div className="admin-login-logo">
          <span><GraduationCap size={20} /></span><b>SchoolPro</b>
        </div>

        {step === 'login' && (
          <form onSubmit={login}>
            <h1>Admin sign in</h1>
            {notice && <p className="admin-login-success">{notice}</p>}
            {error && <p className="admin-login-error">{error}</p>}
            <label>Identifier</label>
            <input type="email" autoComplete="username" autoFocus required value={email} onChange={(e) => setEmail(e.target.value)} />
            <label>Password</label>
            <div className="admin-password-box">
              <input type={showPassword ? 'text' : 'password'} autoComplete="current-password" required value={password} onChange={(e) => setPassword(e.target.value)} />
              <button type="button" aria-label="Onyesha au ficha password" onClick={() => setShowPassword(!showPassword)}>{showPassword ? <EyeOff size={18} /> : <Eye size={18} />}</button>
            </div>
            <button className="admin-signin-btn" disabled={loading}>{loading ? 'Inaingia...' : 'Sign In'}</button>
            <button type="button" className="admin-forgot" onClick={() => { setStep('forgot'); setError(''); setNotice(''); }}>Forgot password?</button>
          </form>
        )}

        {step === 'forgot' && (
          <form onSubmit={sendCode}>
            <h1>Umesahau password?</h1>
            <p className="admin-login-sub">Enter email ya admin. Tutakutumia msimbo wa tarakimu 6 kuthibitisha ni wewe.</p>
            {error && <p className="admin-login-error">{error}</p>}
            <label>Email</label>
            <input type="email" autoFocus required value={email} onChange={(e) => setEmail(e.target.value)} />
            <button className="admin-signin-btn" disabled={loading}>{loading ? 'Inatuma...' : 'Send msimbo'}</button>
            <button type="button" className="admin-forgot" onClick={backToLogin}><ArrowLeft size={14} /> Rudi kwenye sign in</button>
          </form>
        )}

        {step === 'code' && (
          <form onSubmit={verifyCode}>
            <h1>Ingiza msimbo</h1>
            <p className="admin-login-sub">{notice} View email ya <b>{email}</b>. Msimbo unatumika kwa dakika 10.</p>
            {error && <p className="admin-login-error">{error}</p>}
            <label>Msimbo wa tarakimu 6</label>
            <input className="admin-code-input" inputMode="numeric" autoComplete="one-time-code" maxLength={6} autoFocus required value={code} onChange={(e) => setCode(e.target.value.replace(/\D/g, ''))} />
            <button className="admin-signin-btn" disabled={loading || code.length !== 6}>{loading ? 'Inahakiki...' : 'Hakiki msimbo'}</button>
            <button type="button" className="admin-forgot" onClick={() => setStep('forgot')}>Hukuupata? Send tena</button>
          </form>
        )}

        {step === 'reset' && (
          <form onSubmit={savePassword}>
            <h1>Password mpya</h1>
            <p className="admin-login-sub">{notice}</p>
            {error && <p className="admin-login-error">{error}</p>}
            <label>Password mpya</label>
            <div className="admin-password-box">
              <input type={showPassword ? 'text' : 'password'} autoComplete="new-password" minLength={8} autoFocus required value={newPassword} onChange={(e) => setNewPassword(e.target.value)} />
              <button type="button" aria-label="Onyesha au ficha password" onClick={() => setShowPassword(!showPassword)}>{showPassword ? <EyeOff size={18} /> : <Eye size={18} />}</button>
            </div>
            <label>Rudia password mpya</label>
            <input type={showPassword ? 'text' : 'password'} autoComplete="new-password" minLength={8} required value={confirmPassword} onChange={(e) => setConfirmPassword(e.target.value)} />
            <button className="admin-signin-btn" disabled={loading}>{loading ? 'Inahifadhi...' : 'Change password'}</button>
          </form>
        )}
      </div>
    </main>
  );
}




