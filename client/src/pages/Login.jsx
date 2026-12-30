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
      setError(err.response?.data?.message || 'Imeshindikana kuIngia. Try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="login-page">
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
              <input type={showPassword ? 'text' : 'password'} placeholder="Enter Password lako" value={password} onChange={(e) => setPassword(e.target.value)} required />
              <button type="button" className="login-eye" aria-label="Onyesha Password" onClick={() => setShowPassword(!showPassword)}>&#128065;</button>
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

















