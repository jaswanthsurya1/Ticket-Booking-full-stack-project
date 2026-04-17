import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { api } from '../api';
import { useAuth } from '../context/AuthContext';

const DEPARTMENTS = [
  'Computer Science & Engineering', 'Information Technology',
  'Electronics & Communication',    'Mechanical Engineering',
  'Civil Engineering',               'Electrical Engineering',
  'Data Science & AI',               'Faculty / Staff', 'Other',
];

export default function LoginPage() {
  const { login } = useAuth();
  const navigate   = useNavigate();
  const [tab, setTab] = useState('login');        // 'login' | 'register'
  const [loading, setLoading]   = useState(false);
  const [apiError, setApiError] = useState('');

  // Login form
  const [loginForm, setLoginForm] = useState({ email: '', password: '' });
  const [loginErrors, setLoginErrors] = useState({});

  // Register form
  const [regForm, setRegForm] = useState({ name: '', email: '', dept: '', password: '', confirm: '' });
  const [regErrors, setRegErrors] = useState({});

  // ── Login validation ────────────────────────────────────────────────────────
  const validateLogin = () => {
    const e = {};
    if (!loginForm.email.trim()) e.email = 'Email is required.';
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(loginForm.email)) e.email = 'Invalid email format.';
    if (!loginForm.password) e.password = 'Password is required.';
    return e;
  };

  const handleLogin = async (ev) => {
    ev.preventDefault();
    const e = validateLogin();
    if (Object.keys(e).length) { setLoginErrors(e); return; }
    setLoading(true); setApiError('');
    try {
      const data = await api.login(loginForm);
      login(data.token, data.user);
      navigate(data.user.role === 'admin' ? '/admin' : '/dashboard');
    } catch (err) {
      setApiError(err.message);
    } finally { setLoading(false); }
  };

  // ── Register validation ──────────────────────────────────────────────────────
  const validateReg = () => {
    const e = {};
    if (!regForm.name.trim()) e.name = 'Name is required.';
    if (!regForm.email.trim()) e.email = 'Email is required.';
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(regForm.email)) e.email = 'Invalid email format.';
    if (!regForm.dept) e.dept = 'Select your department.';
    if (!regForm.password) e.password = 'Password is required.';
    else if (regForm.password.length < 6) e.password = 'Minimum 6 characters.';
    if (!regForm.confirm) e.confirm = 'Confirm your password.';
    else if (regForm.confirm !== regForm.password) e.confirm = 'Passwords do not match.';
    return e;
  };

  const handleRegister = async (ev) => {
    ev.preventDefault();
    const e = validateReg();
    if (Object.keys(e).length) { setRegErrors(e); return; }
    setLoading(true); setApiError('');
    try {
      const data = await api.register({
        name: regForm.name, email: regForm.email,
        dept: regForm.dept, password: regForm.password,
      });
      login(data.token, data.user);
      navigate('/dashboard');
    } catch (err) {
      setApiError(err.message);
    } finally { setLoading(false); }
  };

  const onLoginChange  = (f) => { setLoginForm(p => ({...p, ...f})); setLoginErrors(p => ({...p, ...Object.fromEntries(Object.keys(f).map(k => [k,'']))})); };
  const onRegChange    = (f) => { setRegForm(p => ({...p, ...f}));   setRegErrors(p => ({...p, ...Object.fromEntries(Object.keys(f).map(k => [k,'']))})); };

  return (
    <div className="auth-page">
      <div className="auth-card">
        {/* Logo */}
        <div className="auth-logo">
          <div className="auth-logo-icon">🎓</div>
          <h1 className="auth-title">TechFest 2026</h1>
          <p className="auth-sub">Internal Department Event Portal</p>
        </div>

        {/* Tabs */}
        <div className="auth-tabs">
          <button id="tab-login"    className={`auth-tab ${tab==='login'    ? 'active':''}`} onClick={() => { setTab('login');    setApiError(''); }}>Sign In</button>
          <button id="tab-register" className={`auth-tab ${tab==='register' ? 'active':''}`} onClick={() => { setTab('register'); setApiError(''); }}>Register</button>
        </div>

        {/* API Error */}
        {apiError && <div className="api-error">⚠ {apiError}</div>}

        {/* ── Login Form ── */}
        {tab === 'login' && (
          <form onSubmit={handleLogin} noValidate>
            <div className="form-group">
              <label className="form-label" htmlFor="login-email">Email ID <span>*</span></label>
              <input id="login-email" type="email" className={`form-input ${loginErrors.email?'error-input':''}`}
                placeholder="your@email.com" value={loginForm.email}
                onChange={e => onLoginChange({ email: e.target.value })} />
              {loginErrors.email && <p className="error-msg">⚠ {loginErrors.email}</p>}
            </div>
            <div className="form-group">
              <label className="form-label" htmlFor="login-password">Password <span>*</span></label>
              <input id="login-password" type="password" className={`form-input ${loginErrors.password?'error-input':''}`}
                placeholder="••••••••" value={loginForm.password}
                onChange={e => onLoginChange({ password: e.target.value })} />
              {loginErrors.password && <p className="error-msg">⚠ {loginErrors.password}</p>}
            </div>
            <button id="login-submit" type="submit" className="btn btn-primary" disabled={loading}>
              {loading ? '⏳ Signing in...' : '🔑 Sign In'}
            </button>
            <p className="auth-hint">
              Admin? Use <strong>admin@techfest.edu</strong> / <strong>admin123</strong>
            </p>
          </form>
        )}

        {/* ── Register Form ── */}
        {tab === 'register' && (
          <form onSubmit={handleRegister} noValidate>
            <div className="form-group">
              <label className="form-label" htmlFor="reg-name">Full Name <span>*</span></label>
              <input id="reg-name" type="text" className={`form-input ${regErrors.name?'error-input':''}`}
                placeholder="e.g. Arjun Sharma" value={regForm.name}
                onChange={e => onRegChange({ name: e.target.value })} />
              {regErrors.name && <p className="error-msg">⚠ {regErrors.name}</p>}
            </div>
            <div className="form-group">
              <label className="form-label" htmlFor="reg-email">Email ID <span>*</span></label>
              <input id="reg-email" type="email" className={`form-input ${regErrors.email?'error-input':''}`}
                placeholder="your@email.com" value={regForm.email}
                onChange={e => onRegChange({ email: e.target.value })} />
              {regErrors.email && <p className="error-msg">⚠ {regErrors.email}</p>}
            </div>
            <div className="form-group">
              <label className="form-label" htmlFor="reg-dept">Department <span>*</span></label>
              <select id="reg-dept" className={`form-input ${regErrors.dept?'error-input':''}`}
                value={regForm.dept} onChange={e => onRegChange({ dept: e.target.value })}>
                <option value="">— Select Department —</option>
                {DEPARTMENTS.map(d => <option key={d} value={d}>{d}</option>)}
              </select>
              {regErrors.dept && <p className="error-msg">⚠ {regErrors.dept}</p>}
            </div>
            <div className="form-group">
              <label className="form-label" htmlFor="reg-password">Password <span>*</span></label>
              <input id="reg-password" type="password" className={`form-input ${regErrors.password?'error-input':''}`}
                placeholder="Min. 6 characters" value={regForm.password}
                onChange={e => onRegChange({ password: e.target.value })} />
              {regErrors.password && <p className="error-msg">⚠ {regErrors.password}</p>}
            </div>
            <div className="form-group">
              <label className="form-label" htmlFor="reg-confirm">Confirm Password <span>*</span></label>
              <input id="reg-confirm" type="password" className={`form-input ${regErrors.confirm?'error-input':''}`}
                placeholder="Re-enter password" value={regForm.confirm}
                onChange={e => onRegChange({ confirm: e.target.value })} />
              {regErrors.confirm && <p className="error-msg">⚠ {regErrors.confirm}</p>}
            </div>
            <button id="register-submit" type="submit" className="btn btn-primary" disabled={loading}>
              {loading ? '⏳ Registering...' : '✨ Create Account'}
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
