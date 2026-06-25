// Base API path resolves dynamically so frontend works across live servers and local files
const API_BASE = window.location.port === '3001' ? '' : 'http://localhost:3001';

function decodeJwt(token) {
  try {
    const base64Url = token.split('.')[1];
    const base64 = base64Url.replace(/-/g, '+').replace(/_/g, '/');
    const jsonPayload = decodeURIComponent(atob(base64).split('').map(function(c) {
      return '%' + ('00' + c.charCodeAt(0).toString(16)).slice(-2);
    }).join(''));
    return JSON.parse(jsonPayload);
  } catch (e) {
    return null;
  }
}

function showForm(type) {
  const isLogin = type === 'login';
  document.getElementById('form-title').innerText = isLogin ? 'Welcome Back' : 'Create Account';
  document.getElementById('submit-btn').innerText = isLogin ? 'Login' : 'Signup';
  document.getElementById('hero-title').innerText = isLogin ? 'Stay Focused' : 'Join Us';
  document.getElementById('signup-only').style.display = isLogin ? 'none' : 'block';
  document.getElementById('fullname').required = !isLogin;
  document.getElementById('confirm-password').required = !isLogin;
  document.getElementById('forgot-pw').style.display = isLogin ? 'block' : 'none';

  document.getElementById('toggle-login').className = isLogin ? 'active' : '';
  document.getElementById('toggle-signup').className = isLogin ? '' : 'active';

  document.getElementById('switch-prompt').innerHTML = isLogin ?
    'Not a member? <span onclick="showForm(\'signup\')">Signup now</span>' :
    'Already a member? <span onclick="showForm(\'login\')">Login now</span>';

  clearError();
}

function showError(message) {
  const errorEl = document.getElementById('auth-error');
  if (!errorEl) return;
  errorEl.textContent = message;
  errorEl.style.display = 'block';
}

function clearError() {
  const errorEl = document.getElementById('auth-error');
  if (!errorEl) return;
  errorEl.textContent = '';
  errorEl.style.display = 'none';
}

async function submitAuthForm(event) {
  event.preventDefault();
  clearError();

  const email = document.getElementById('email').value.trim();
  const password = document.getElementById('password').value;
  const name = document.getElementById('fullname').value.trim();
  const confirmPassword = document.getElementById('confirm-password').value;
  const isLogin = document.getElementById('signup-only').style.display === 'none';
  const url = isLogin ? '/api/auth/login' : '/api/auth/signup';

  if (!email || !password) {
    showError('Email and password are required.');
    return;
  }

  if (!isLogin) {
    if (!name) {
      showError('Please enter your full name.');
      return;
    }
    if (!confirmPassword) {
      showError('Please confirm your password.');
      return;
    }
    if (password !== confirmPassword) {
      showError('Passwords do not match.');
      return;
    }
  }

  try {
    const response = await fetch(API_BASE + url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password, confirmPassword, name }),
    });

    const data = await response.json();
    if (!response.ok) {
      showError(data.error || 'Authentication failed.');
      return;
    }

    // Clear previous session/progress data before saving new login
    sessionStorage.clear();

    if (data.user) {
      sessionStorage.setItem('fsh_user', JSON.stringify({
        email: data.user.email,
        name: data.user.name,
        role: data.user.role,
        canAccessAdmin: data.user.canAccessAdmin,
        assignedSubjects: data.user.assignedSubjects || []
      }));
      if (data.user.canAccessAdmin) window.location.href = 'admin.html';
      else if (data.user.role === 'teacher') window.location.href = 'teacher.html';
      else window.location.href = 'main.html';
    } else {
      sessionStorage.setItem('fsh_user', JSON.stringify({ email }));
      window.location.href = 'main.html';
    }
  } catch (error) {
    showError('Unable to reach the server. Please try again later.');
    console.error('Auth submit error:', error);
  }
}

async function handleCredentialResponse(resp) {
  if (resp && resp.credential) {
    await completeGoogleAuth(resp.credential);
  } else {
    showError('Google authentication failed: No credential returned.');
  }
}

// Complete Google authentication with backend
async function completeGoogleAuth(credential) {
  clearError();
  try {
    const response = await fetch(API_BASE + '/api/auth/google', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ credential })
    });

    const data = await response.json();
    if (!response.ok) {
      showError(data.error || 'Google authentication failed.');
      return;
    }

    // Clear previous session/progress data before saving new login
    sessionStorage.clear();

    sessionStorage.setItem('fsh_user', JSON.stringify({
      email: data.user.email,
      name: data.user.name,
      picture: data.user.picture,
      role: data.user.role,
      canAccessAdmin: data.user.canAccessAdmin,
      assignedSubjects: data.user.assignedSubjects || []
    }));

    if (data.user.canAccessAdmin) window.location.href = 'admin.html';
    else if (data.user.role === 'teacher') window.location.href = 'teacher.html';
    else window.location.href = 'main.html';
  } catch (err) {
    showError('Unable to connect to Google authentication server.');
    console.error('Google auth error:', err);
  }
}

// Dynamically initialize Google GSI if a Client ID is configured in .env
async function initGoogleAuth() {
  try {
    const res = await fetch(API_BASE + '/api/auth/google/client-id');
    const data = await res.json();
    const clientId = (data.clientId || '').trim();

    if (!clientId || clientId === 'YOUR_GOOGLE_CLIENT_ID') {
      console.warn("Google Client ID is not configured in backend/.env. Google button will not render.");
      const container = document.getElementById('googleAuthContainer');
      if (container) {
        container.innerHTML = `<div style="color: #777; font-size: 13px; text-align: center; margin-top: 10px;">Google sign-in is not configured yet (add GOOGLE_CLIENT_ID to backend/.env)</div>`;
      }
      return;
    }

    // Wait for official GSI script to load, then initialize
    if (typeof google !== 'undefined' && google.accounts && google.accounts.id) {
      google.accounts.id.initialize({
        client_id: clientId,
        callback: handleCredentialResponse,
        context: 'signin',
        ux_mode: 'popup'
      });
      google.accounts.id.renderButton(
        document.getElementById('gsiButton'),
        { theme: 'outline', size: 'large', width: 280 }
      );
    } else {
      // Retry in case script is deferred/async
      setTimeout(initGoogleAuth, 500);
    }
  } catch (err) {
    console.error("Failed to fetch Google Client ID from backend:", err);
  }
}

document.addEventListener('DOMContentLoaded', () => {
  showForm('login');
  document.getElementById('authForm').addEventListener('submit', submitAuthForm);
  initGoogleAuth();
});