// DOM READY 
document.addEventListener('DOMContentLoaded', () => {
  redirectIfLoggedIn();
  bindEvents();
});

// TAB SWITCHING 
function switchTab(tab) {
  const isLogin = tab === 'login';
  document.querySelectorAll('.tab-btn').forEach((b, i) => {
    b.classList.toggle('active', isLogin ? i === 0 : i === 1);
  });
  document.getElementById('tab-login').classList.toggle('active', isLogin);
  document.getElementById('tab-register').classList.toggle('active', !isLogin);
  clearMessages();
}

function clearMessages() {
  ['login-msg', 'reg-msg'].forEach(id => {
    const el = document.getElementById(id);
    if (el) el.className = 'msg';
  });
}

// SHOW MESSAGE 
function showMsg(id, text, type) {
  const el = document.getElementById(id);
  if (!el) return;
  el.textContent = text;
  el.className = `msg ${type}`;
}

// BIND EVENTS 
function bindEvents() {
  // Login form
  document.getElementById('login-form')?.addEventListener('submit', async (e) => {
    e.preventDefault();
    await doLogin();
  });

  // Register form
  document.getElementById('register-form')?.addEventListener('submit', async (e) => {
    e.preventDefault();
    await doRegister();
  });

  // Tab buttons
  document.querySelectorAll('.tab-btn').forEach((btn, i) => {
    btn.addEventListener('click', () => switchTab(i === 0 ? 'login' : 'register'));
  });

  // Google buttons
  document.querySelectorAll('.btn-google').forEach(btn => {
    btn.addEventListener('click', doGoogleLogin);
  });
}

// LOGIN 
async function doLogin() {
  const email    = document.getElementById('login-email').value.trim();
  const password = document.getElementById('login-password').value;

  if (!email || !password) {
    showMsg('login-msg', 'Please fill in all fields.', 'error');
    return;
  }

  const btn = document.getElementById('login-btn');
  setLoading(btn, true);

  try {
    const res = await fetch(`${API}/api/Auth/login`, {
      method: 'POST',
      headers: jsonHeaders(),
      body: JSON.stringify({ email, password })
    });
    const data = await res.json();

    if (!res.ok) {
      showMsg('login-msg', data.error || 'Login failed. Check your credentials.', 'error');
      return;
    }

    setToken(data.token);
    showMsg('login-msg', 'Login successful! Redirecting...', 'success');
    setTimeout(() => window.location.href = 'dashboard.html', 800);

  } catch (e) {
    showMsg('login-msg', 'Cannot connect to server. Is the backend running?', 'error');
  } finally {
    setLoading(btn, false);
  }
}

// REGISTER 
async function doRegister() {
  const email    = document.getElementById('reg-email').value.trim();
  const password = document.getElementById('reg-password').value;

  if (!email || !password) {
    showMsg('reg-msg', 'Please fill in all fields.', 'error');
    return;
  }

  if (password.length < 6) {
    showMsg('reg-msg', 'Password must be at least 6 characters.', 'error');
    return;
  }

  const btn = document.getElementById('register-btn');
  setLoading(btn, true);

  try {
    const res = await fetch(`${API}/api/Auth/register`, {
      method: 'POST',
      headers: jsonHeaders(),
      body: JSON.stringify({ email, password })
    });
    const data = await res.json();

    if (!res.ok) {
      showMsg('reg-msg', data.error || 'Registration failed.', 'error');
      return;
    }

    showMsg('reg-msg', data.message || 'Account created! Please log in.', 'success');
    setTimeout(() => switchTab('login'), 1500);

  } catch (e) {
    showMsg('reg-msg', 'Cannot connect to server. Is the backend running?', 'error');
  } finally {
    setLoading(btn, false);
  }
}

// GOOGLE LOGIN 
function doGoogleLogin() {
  //  Step 1: Add Google Identity Services script to index.html:
  // <script src="https://accounts.google.com/gsi/client" async defer></script>
  
  // Step 2: Replace 'YOUR_GOOGLE_CLIENT_ID' below with your actual client ID
  // from Google Cloud Console ==> APIs & Services ==> Credentials
  
  // Step 3: Uncomment the lines below:

  // google.accounts.id.initialize({
  //   client_id: '442067558775-vjb0nlj843sa72v37fpras6rc05suamj.apps.googleusercontent.com',
  //   callback: handleGoogleCredential
  // });
  // google.accounts.id.prompt();

  alert('Google Sign-In: Add your Google Client ID in auth.js and uncomment the Google Identity code.');
}

async function handleGoogleCredential(response) {
  try {
    const res = await fetch(`${API}/api/Auth/google`, {
      method: 'POST',
      headers: jsonHeaders(),
      body: JSON.stringify({ idToken: response.credential })
    });
    const data = await res.json();

    if (!res.ok) {
      showMsg('login-msg', data.error || 'Google login failed.', 'error');
      return;
    }

    setToken(data.token);
    window.location.href = 'dashboard.html';

  } catch (e) {
    showMsg('login-msg', 'Cannot connect to server.', 'error');
  }
}

// LOADING STATE 
function setLoading(btn, loading) {
  if (!btn) return;
  btn.disabled = loading;
  btn.innerHTML = loading
    ? '<span class="spinner"></span> Please wait...'
    : btn.dataset.label || btn.textContent;
}