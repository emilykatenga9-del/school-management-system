import { useState } from 'react';
import SeasonFX from './SeasonFX.jsx';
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
      setError(err.response?.data?.message || 'Imeshindikana kuingia. Jaribu tena.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="login-page"><SeasonFX />
      <div className="login-content">
        <div className="login-logo">
          <svg viewBox="0 0 64 64" width="54" height="54" fill="none" stroke="#12284b" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
            <path d="M32 6v10M27 11h10" stroke="#c9a227" />
            <path d="M32 16 L14 30v26h36V30z" />
            <path d="M26 56V42a6 6 0 0 1 12 0v14" />
            <circle cx="32" cy="33" r="3.4" stroke="#c9a227" />
          </svg>
        </div>
        <h1 className="login-title">NEWMAN</h1>
        <div className="login-divider"><span></span><i></i><span></span></div>
        <p className="login-school">Saint John Henry Newman School</p>
        <p className="login-diocese">Jimbo Katoliki Kigoma</p>

        <h2 className="login-welcome">Karibu tena</h2><p className="login-sub">Ingia kuendelea kwenye akaunti yako</p><form className="login-form" onSubmit={handleSubmit}>
          {error && <div className="error">{error}</div>}
          <label className="login-label">Barua pepe</label>
          <input type="email" placeholder="mfano@shule.ac.tz" value={email} onChange={(e) => setEmail(e.target.value)} required />
          <label className="login-label">Nenosiri</label>
          <div className="password-field">
            <input type={showPassword ? 'text' : 'password'} placeholder="Weka nenosiri lako" value={password} onChange={(e) => setPassword(e.target.value)} required />
            <button type="button" aria-label="Onyesha nenosiri" onClick={() => setShowPassword(!showPassword)}>
              {showPassword ? 'Ficha' : 'Onyesha'}
            </button>
          </div>
          <p className="login-forgot">Umesahau nenosiri? Wasiliana na ofisi ya shule.</p>
          <button className="login-btn" disabled={loading}>{loading ? 'Inaingia...' : 'Ingia'}</button>
        </form>
        <p className="login-footer">IMANI &bull; ELIMU &bull; UTUMISHI</p>
      </div>
    </div>
  );
}


