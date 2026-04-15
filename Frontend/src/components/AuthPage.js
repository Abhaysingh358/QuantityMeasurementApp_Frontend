import React, { useState } from 'react';
import '../styles/auth.css';
import { API } from '../utils/constants';
import { setToken, jsonHeaders } from '../utils/token';
import GoogleIcon from './GoogleIcon';

export default function AuthPage({ onLogin }) {
  const [tab, setTab]         = useState('login');
  const [loginEmail, setLE]   = useState('');
  const [loginPass,  setLP]   = useState('');
  const [regEmail,   setRE]   = useState('');
  const [regPass,    setRP]   = useState('');
  const [loginMsg,   setLM]   = useState(null); // { type: 'error'|'success', text: '' }
  const [regMsg,     setRM]   = useState(null);
  const [loading, setLoading] = useState(false);

  // LOGIN 
  async function doLogin(e) {
    e.preventDefault();
    if (!loginEmail || !loginPass) {
      setLM({ type: 'error', text: 'Please fill in all fields.' });
      return;
    }
    setLoading(true);
    setLM(null);
    try {
      const res  = await fetch(`${API}/api/Auth/login`, {
        method:  'POST',
        headers: jsonHeaders(),
        body:    JSON.stringify({ email: loginEmail, password: loginPass }),
      });
      const data = await res.json();
      if (!res.ok) {
        setLM({ type: 'error', text: data.error || 'Login failed. Check your credentials.' });
        return;
      }
      setToken(data.token);
      setLM({ type: 'success', text: 'Login successful! Redirecting...' });
      setTimeout(onLogin, 800);
    } catch {
      setLM({ type: 'error', text: 'Cannot connect to server. Is the backend running?' });
    } finally {
      setLoading(false);
    }
  }

  //  REGISTER 
  async function doRegister(e) {
    e.preventDefault();
    if (!regEmail || !regPass) {
      setRM({ type: 'error', text: 'Please fill in all fields.' });
      return;
    }
    if (regPass.length < 6) {
      setRM({ type: 'error', text: 'Password must be at least 6 characters.' });
      return;
    }
    setLoading(true);
    setRM(null);
    try {
      const res  = await fetch(`${API}/api/Auth/register`, {
        method:  'POST',
        headers: jsonHeaders(),
        body:    JSON.stringify({ email: regEmail, password: regPass }),
      });
      const data = await res.json();
      if (!res.ok) {
        setRM({ type: 'error', text: data.error || 'Registration failed.' });
        return;
      }
      setRM({ type: 'success', text: data.message || 'Account created! Please log in.' });
      setTimeout(() => setTab('login'), 1500);
    } catch {
      setRM({ type: 'error', text: 'Cannot connect to server. Is the backend running?' });
    } finally {
      setLoading(false);
    }
  }

  // GOOGLE 
  function doGoogle() {
    // Step 1: Add this script to public/index.html:
    //   <script src="https://accounts.google.com/gsi/client" async defer></script>
    // Step 2: Replace YOUR_GOOGLE_CLIENT_ID below with your actual client ID
    //   from Google Cloud Console → APIs & Services → Credentials
    // Step 3: Uncomment the code below:

    // window.google.accounts.id.initialize({
    //   client_id: 'YOUR_GOOGLE_CLIENT_ID',
    //   callback: handleGoogleCredential,
    // });
    // window.google.accounts.id.prompt();

    alert('Google Sign-In: Add your Google Client ID in AuthPage.js and uncomment the Google Identity code.');
  }

  async function handleGoogleCredential(response) {
    try {
      const res  = await fetch(`${API}/api/Auth/google`, {
        method:  'POST',
        headers: jsonHeaders(),
        body:    JSON.stringify({ idToken: response.credential }),
      });
      const data = await res.json();
      if (!res.ok) {
        setLM({ type: 'error', text: data.error || 'Google login failed.' });
        return;
      }
      setToken(data.token);
      onLogin();
    } catch {
      setLM({ type: 'error', text: 'Cannot connect to server.' });
    }
  }

  return (
    <>
      <div className="orb orb1" />
      <div className="orb orb2" />
      <div className="auth-wrap">
        <div className="brand">
          <div className="brand-logo">QuantiMeasurementApp</div>
          <div className="brand-sub">Quantity Measurement App</div>
        </div>

        <div className="card">
          {/* TABS */}
          <div className="tabs">
            <button
              className={`tab-btn${tab === 'login' ? ' active' : ''}`}
              onClick={() => setTab('login')}
            >Login</button>
            <button
              className={`tab-btn${tab === 'register' ? ' active' : ''}`}
              onClick={() => setTab('register')}
            >Register</button>
          </div>

          {/* LOGIN PANEL */}
          {tab === 'login' && (
            <div>
              <form onSubmit={doLogin}>
                <div className="form-group">
                  <label htmlFor="login-email">Email</label>
                  <input
                    id="login-email"
                    type="email"
                    placeholder="you@example.com"
                    value={loginEmail}
                    onChange={e => setLE(e.target.value)}
                    required
                  />
                </div>
                <div className="form-group">
                  <label htmlFor="login-password">Password</label>
                  <input
                    id="login-password"
                    type="password"
                    placeholder="••••••••"
                    value={loginPass}
                    onChange={e => setLP(e.target.value)}
                    required
                  />
                </div>
                <button type="submit" className="btn-primary" disabled={loading}>
                  {loading ? <><span className="spinner" /> Please wait...</> : 'Sign In'}
                </button>
              </form>
              <div className="divider">or</div>
              <button className="btn-google" onClick={doGoogle}>
                <GoogleIcon /> Continue with Google
              </button>
              {loginMsg && (
                <div className={`msg ${loginMsg.type}`}>{loginMsg.text}</div>
              )}
            </div>
          )}

          {/* REGISTER PANEL */}
          {tab === 'register' && (
            <div>
              <form onSubmit={doRegister}>
                <div className="form-group">
                  <label htmlFor="reg-email">Email</label>
                  <input
                    id="reg-email"
                    type="email"
                    placeholder="you@example.com"
                    value={regEmail}
                    onChange={e => setRE(e.target.value)}
                    required
                  />
                </div>
                <div className="form-group">
                  <label htmlFor="reg-password">Password</label>
                  <input
                    id="reg-password"
                    type="password"
                    placeholder="Min 6 characters"
                    value={regPass}
                    onChange={e => setRP(e.target.value)}
                    required
                  />
                </div>
                <button type="submit" className="btn-primary" disabled={loading}>
                  {loading ? <><span className="spinner" /> Please wait...</> : 'Create Account'}
                </button>
              </form>
              <div className="divider">or</div>
              <button className="btn-google" onClick={doGoogle}>
                <GoogleIcon /> Continue with Google
              </button>
              {regMsg && (
                <div className={`msg ${regMsg.type}`}>{regMsg.text}</div>
              )}
            </div>
          )}
        </div>
      </div>
    </>
  );
}
