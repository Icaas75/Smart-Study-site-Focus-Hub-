const API_BASE = window.location.port === '3001' ? '' : 'http://localhost:3001';

function getToken() {
  return new URLSearchParams(window.location.search).get('token');
}

function showError(msg) {
  const el = document.getElementById('inviteError');
  if (!el) return;
  el.textContent = msg;
  el.style.display = msg ? 'block' : 'none';
}

async function init() {
  const token     = getToken();
  const intro     = document.getElementById('inviteIntro');
  const form      = document.getElementById('inviteForm');
  const invalid   = document.getElementById('inviteInvalid');
  const heading   = document.getElementById('inviteHeading');
  const cardTitle = document.getElementById('cardTitle');
  const doneEl    = document.getElementById('inviteDone');
  const doneMsgEl = document.getElementById('inviteDoneMsg');
  const subEl     = document.getElementById('inviteSubjects');

  if (!token) {
    intro.textContent = '';
    invalid.textContent = 'Invalid invitation link. Please check your email for the correct link.';
    invalid.style.display = 'block';
    return;
  }

  try {
    const res  = await fetch(`${API_BASE}/api/invite/${encodeURIComponent(token)}`);
    const data = await res.json();

    if (!res.ok) {
      intro.textContent = '';
      invalid.textContent = data.error || 'Invitation not valid.';
      invalid.style.display = 'block';
      return;
    }

    const isAdmin = data.inviteType === 'sub_admin';

    // Update page title & heading
    document.title = isAdmin
      ? 'Activate admin account • Focus Hub'
      : 'Activate teacher account • Focus Hub';

    if (heading) {
      heading.textContent = isAdmin ? 'Administrator Invitation' : 'Teacher Invitation';
    }
    if (cardTitle) {
      cardTitle.textContent = isAdmin ? 'Activate Admin Account' : 'Activate Teacher Account';
    }

    intro.innerHTML = `Hello <strong>${data.name}</strong>, complete your account setup for <strong>${data.email}</strong>.`;

    // Subjects / role info
    if (subEl) {
      subEl.style.display = 'block';
      subEl.textContent = isAdmin
        ? '🛡️ You will get access to the Admin dashboard after setting your password.'
        : `📚 Assigned subjects: ${(data.assignedSubjects || []).join(', ') || '—'}. All other subjects are read-only.`;
    }

    form.hidden = false;

    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      showError('');

      const password        = document.getElementById('invitePassword').value;
      const confirmPassword = document.getElementById('inviteConfirm').value;

      if (password !== confirmPassword) {
        showError('Passwords do not match.');
        return;
      }

      const btn = document.getElementById('inviteSubmit');
      btn.disabled    = true;
      btn.textContent = 'Activating…';

      try {
        const acceptRes  = await fetch(`${API_BASE}/api/invite/${encodeURIComponent(token)}/accept`, {
          method:  'POST',
          headers: { 'Content-Type': 'application/json' },
          body:    JSON.stringify({ password, confirmPassword })
        });
        const acceptData = await acceptRes.json();

        if (!acceptRes.ok) {
          showError(acceptData.error || 'Activation failed.');
          btn.disabled    = false;
          btn.textContent = 'Activate Account';
          return;
        }

        // Show success
        form.hidden = true;
        if (subEl) subEl.style.display = 'none';

        intro.textContent = isAdmin
          ? 'Your admin account is ready!'
          : 'Your teacher account is ready!';

        if (doneEl)    doneEl.hidden = false;
        if (doneMsgEl) doneMsgEl.textContent = isAdmin
          ? 'Your admin account is set up. Sign in to open the Admin dashboard.'
          : 'Your teacher account is set up. Sign in to open the Teacher portal.';

      } catch {
        showError('Could not reach the server. Please try again.');
        btn.disabled    = false;
        btn.textContent = 'Activate Account';
      }
    });

  } catch {
    invalid.textContent = 'Could not reach the server. Please check your connection.';
    invalid.style.display = 'block';
  }
}

document.addEventListener('DOMContentLoaded', init);
