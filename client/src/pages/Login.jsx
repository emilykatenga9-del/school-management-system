import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';

export default function Login() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const user = await login(email, password);
      navigate('/' + user.role);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to sign in. Try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="login-page">      <div className="ny-lights">{Array.from({length:24}).map((_,i)=><span key={i} style={{animationDelay:(i%6)*0.18+'s'}} />)}</div>
      <div className="ny-banner">✨ Welcoming 2027 ✨<br/>🎉 Happy New Year to All 🎉</div>
      <style>{`
        .login-page{position:relative;overflow:hidden}
        .ny-lights{position:absolute;top:0;left:0;right:0;display:flex;justify-content:space-between;padding:8px 4px;z-index:10;pointer-events:none}
        .ny-lights span{width:12px;height:12px;border-radius:50%;background:#facc15;box-shadow:0 0 12px 4px #facc15;animation:nyBlink .7s infinite alternate}
        .ny-lights span:nth-child(4n+2){background:#ef4444;box-shadow:0 0 12px 4px #ef4444}
        .ny-lights span:nth-child(4n+3){background:#22c55e;box-shadow:0 0 12px 4px #22c55e}
        .ny-lights span:nth-child(4n+4){background:#38bdf8;box-shadow:0 0 12px 4px #38bdf8}
        @keyframes nyBlink{from{opacity:.2;transform:scale(.7)}to{opacity:1;transform:scale(1.3)}}
        .ny-banner{position:relative;z-index:10;text-align:center;color:#facc15;font-weight:800;font-size:21px;line-height:1.35;padding:30px 10px 2px;text-shadow:0 0 14px rgba(250,204,21,.85);animation:nyGlow 1s infinite alternate}
        @keyframes nyGlow{from{opacity:.75}to{opacity:1}}
      `}</style>
      <div className="login-content">
        <div className="login-top">
          <img className="login-crest" src="/icon-512.png" alt="Newman" />
          <h1 className="login-title">NEWMAN</h1>
          <div className="login-divider"><span></span><i></i><span></span></div>
          <p className="login-school">Saint John Henry Newman School,</p>
          <p className="login-diocese">Catholic Diocese of Kigoma</p>
        </div>
        <div className="login-bottom">
          <h2 className="login-welcome">Welcome</h2>
          
          <form className="login-form" onSubmit={handleSubmit}>
            {error && <div className="error">{error}</div>}
            <label className="login-label">Email</label>
            <div className="login-field"><span className="login-icon">&#9993;</span>
              <input type="email" placeholder="Enter your email" value={email} onChange={(e) => setEmail(e.target.value)} required />
            </div>
            <label className="login-label">Password</label>
            <div className="login-field"><span className="login-icon">&#128274;</span>
              <input type={showPassword ? 'text' : 'password'} placeholder="Enter your password" value={password} onChange={(e) => setPassword(e.target.value)} required />
              <button type="button" className="login-eye" aria-label="Show password" onClick={() => setShowPassword(!showPassword)}>&#128065;</button>
            </div>
            <div className="login-row">
              <label className="login-remember"><input type="checkbox" /> Remember me</label>
              <span className="login-forgot2">Forgot Password?</span>
            </div>
            <button className="login-btn" disabled={loading}>{loading ? 'Signing in...' : <>Sign In <span className="login-arrow">&#8594;</span></>}</button>
          </form>
          <p className="login-register">Don't have an account? <b>Register</b></p>
          <div className="login-divider login-divider2"><span></span><i></i><span></span></div>
          <p className="login-footer">FAITH &bull; EDUCATION &bull; SERVICE</p>
        </div>
      </div>
    </div>
  );
}


















