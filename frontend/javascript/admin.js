/**
 * Focus Hub — Admin console
 */

const API_BASE = window.location.port === '3001' ? '' : 'http://localhost:3001';

const state = {
  email: '',
  isMainAdmin: false,
  subjectNames: [],
  iframeStudentLoaded: false,
  iframeTeacherLoaded: false,
  leaderboardStudents: [],
  unitCounts: {}
};

const $ = (id) => document.getElementById(id);

function toast(msg, isError = false) {
  const el = $('admToast');
  if (!el) return;
  el.textContent = msg;
  el.classList.toggle('is-error', isError);
  el.classList.toggle('is-success', !isError);
  el.hidden = false;
  clearTimeout(toast._t);
  toast._t = setTimeout(() => {
    el.hidden = true;
    el.classList.remove('is-success');
  }, 4000);
}

/**
 * Flash a submit button green with a checkmark to confirm success.
 */
function showSuccess(btn, originalText = 'Send invitation') {
  const prev = btn.textContent;
  btn.textContent = '✓ Sent!';
  btn.style.background = '#16a34a';
  btn.style.color = '#fff';
  btn.style.transition = 'background 0.3s';
  setTimeout(() => {
    btn.textContent = originalText;
    btn.style.background = '';
    btn.style.color = '';
  }, 3000);
}

function getUser() {
  try {
    return JSON.parse(sessionStorage.getItem('fsh_user') || 'null');
  } catch {
    return null;
  }
}

function redirectLogin() {
  window.location.href = 'login.html';
}

function authQuery() {
  return `email=${encodeURIComponent(state.email)}`;
}

async function api(path, options = {}) {
  const sep = path.includes('?') ? '&' : '?';
  const url = `${API_BASE}${path}${sep}${authQuery()}`;
  const res = await fetch(url, {
    ...options,
    headers: { 'Content-Type': 'application/json', ...options.headers }
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.error || `Request failed (${res.status})`);
  return data;
}

async function requireAdmin() {
  const user = getUser();
  if (!user?.email) {
    redirectLogin();
    return false;
  }
  state.email = user.email;

  const me = await fetch(`${API_BASE}/api/me?email=${encodeURIComponent(state.email)}`).then((r) => r.json());
  if (!me.canAccessAdmin) {
    toast('Admin access only. Use MAIN_ADMIN_EMAILS or SUB_ADMIN_EMAILS in .env', true);
    document.querySelector('.adm-layout').style.opacity = '0.4';
    return false;
  }

  state.isMainAdmin = me.role === 'admin';
  $('admUser').textContent = me.name ? `${me.name} (${state.email})` : state.email;

  if (!state.isMainAdmin) {
    const subTab = $('tabSubAdmins');
    if (subTab) subTab.style.display = 'none';
    const invitePanel = $('teacherInvitePanel');
    if (invitePanel) invitePanel.hidden = true;
    const adminInvitePanel = $('adminInvitePanel');
    if (adminInvitePanel) adminInvitePanel.hidden = true;
  } else {
    const invitePanel = $('teacherInvitePanel');
    if (invitePanel) invitePanel.hidden = false;
    const adminInvitePanel = $('adminInvitePanel');
    if (adminInvitePanel) adminInvitePanel.hidden = false;
  }

  return true;
}

async function loadStats() {
  const stats = await api('/api/admin/stats');
  $('statStudents').textContent = stats.studentCount ?? 0;
  $('statTeachers').textContent = stats.teacherCount ?? 0;

  const wrap = $('subjectStats');
  wrap.innerHTML = '';
  const avgs = stats.subjectAverages || {};
  state.subjectNames = Object.keys(avgs);
  state.unitCounts = stats.unitCounts || {};

  Object.entries(avgs).forEach(([name, pct]) => {
    const div = document.createElement('div');
    div.className = 'adm-subject-stat';
    div.innerHTML = `<span>${escapeHtml(name)}</span><strong>${pct}%</strong>`;
    wrap.appendChild(div);
  });

  if (!Object.keys(avgs).length) {
    wrap.innerHTML = '<p class="adm-hint">No subject progress data yet.</p>';
  }

  try {
    await loadLeaderboard();
  } catch (err) {
    console.error('Leaderboard load error:', err);
    const list = $('leaderboardList');
    if (list) {
      list.innerHTML = '<p class="adm-hint">Could not load leaderboard.</p>';
    }
  }
}

function unitEntry(subjectData, index) {
  if (!subjectData) return { nav: 0, quiz: 0 };
  if (Array.isArray(subjectData)) {
    return subjectData[index] || { nav: 0, quiz: 0 };
  }
  return subjectData[index] ?? subjectData[String(index)] ?? { nav: 0, quiz: 0 };
}

function subjectProgressPercent(subjectData, unitCount) {
  if (!unitCount || unitCount < 1) return 0;
  let earned = 0;
  for (let i = 0; i < unitCount; i++) {
    const u = unitEntry(subjectData, i);
    earned += (u.nav || 0) + (u.quiz || 0);
  }
  return Math.round((earned / (unitCount * 100)) * 100);
}

function populateLeaderboardFilter() {
  const select = $('leaderboardFilter');
  if (!select) return;

  const current = select.value;
  const subjects = state.subjectNames.length
    ? state.subjectNames
    : Object.keys(state.unitCounts);

  select.innerHTML = '';

  const addOption = (value, label) => {
    const opt = document.createElement('option');
    opt.value = value;
    opt.textContent = label;
    select.appendChild(opt);
  };

  addOption('total', 'Total progress');
  subjects.forEach((s) => addOption(s, s));
  addOption('streak', 'Streak');

  const valid = ['total', 'streak', ...subjects];
  select.value = valid.includes(current) ? current : 'total';
}

function getLeaderboardMetric(student, filter) {
  const prog = student.progress || {};
  if (filter === 'total') return prog.overallProgress ?? 0;
  if (filter === 'streak') return prog.studyStreak ?? 0;
  const unitCount = state.unitCounts[filter] || 1;
  return subjectProgressPercent(prog.subjectProgress?.[filter], unitCount);
}

function formatLeaderboardValue(filter, value) {
  if (filter === 'streak') return `${value} day${value === 1 ? '' : 's'}`;
  return `${value}%`;
}

function renderLeaderboard(filter) {
  const list = $('leaderboardList');
  if (!list) return;

  const ranked = [...state.leaderboardStudents]
    .map((s) => ({ student: s, metric: getLeaderboardMetric(s, filter) }))
    .sort((a, b) => b.metric - a.metric);

  list.innerHTML = '';

  if (!ranked.length) {
    list.innerHTML = '<p class="adm-hint">No students to rank yet.</p>';
    return;
  }

  ranked.forEach(({ student, metric }, index) => {
    const item = document.createElement('div');
    item.className = 'adm-leaderboard-item';
    const valueClass = filter === 'streak' ? 'adm-leaderboard-value is-streak' : 'adm-leaderboard-value';
    item.innerHTML = `
      <span class="adm-leaderboard-rank">${index + 1}</span>
      <div class="adm-leaderboard-name">
        ${escapeHtml(student.name || 'Student')}
        <div class="adm-leaderboard-email">${escapeHtml(student.email)}</div>
      </div>
      <span class="${valueClass}">${formatLeaderboardValue(filter, metric)}</span>
    `;
    list.appendChild(item);
  });
}

async function loadLeaderboard() {
  const users = await api('/api/admin/users?role=student');
  state.leaderboardStudents = users;
  populateLeaderboardFilter();
  renderLeaderboard($('leaderboardFilter')?.value || 'total');
}

function formatDate(d) {
  return d ? new Date(d).toLocaleString() : '—';
}

function renderStudentsTable(users) {
  $('studentsCount').textContent = users.length;
  const tbody = $('studentsTable');
  tbody.innerHTML = '';

  if (!users.length) {
    tbody.innerHTML = '<tr><td colspan="6">No students found.</td></tr>';
    return;
  }

  users.forEach((u) => {
    const tr = document.createElement('tr');
    const prog = u.progress?.overallProgress ?? 0;
    const mins = Math.floor((u.progress?.timeStudied || 0) / 60);
    tr.innerHTML = `
      <td><strong>${escapeHtml(u.name || '—')}</strong></td>
      <td>${escapeHtml(u.email)}</td>
      <td><span class="adm-badge">${prog}%</span></td>
      <td>${mins} mins</td>
      <td>${u.progress?.pendingTasksCount ?? 0}</td>
      <td>${formatDate(u.createdAt)}</td>
    `;
    tbody.appendChild(tr);
  });
}

function buildSubjectEditor(user, onSave) {
  const wrap = document.createElement('div');
  wrap.className = 'adm-subject-edit';

  const current = user.assignedSubjects || [];
  current.forEach((s) => {
    const tag = document.createElement('span');
    tag.className = 'adm-tag';
    tag.textContent = s;
    wrap.appendChild(tag);
  });

  if (state.isMainAdmin) {
    const inp = document.createElement('input');
    inp.type = 'text';
    inp.placeholder = 'Chemistry, Biology, …';
    inp.value = current.join(', ');
    inp.style.minWidth = '180px';
    inp.style.flex = '1';

    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'btn sm';
    btn.textContent = 'Save';
    btn.addEventListener('click', () => {
      const subjects = inp.value.split(',').map((s) => s.trim()).filter(Boolean);
      onSave(subjects);
    });

    wrap.append(inp, btn);
  } else if (!current.length) {
    wrap.appendChild(document.createTextNode('—'));
  }

  return wrap;
}

async function saveTeacherSubjects(userId, subjects) {
  await api(`/api/admin/users/${userId}`, {
    method: 'PATCH',
    body: JSON.stringify({ email: state.email, assignedSubjects: subjects })
  });
  toast('Teacher subjects updated.');
  await loadTeachers();
}

function renderTeachersTable(users) {
  $('teachersCount').textContent = users.length;
  const tbody = $('teachersTable');
  tbody.innerHTML = '';

  if (!users.length) {
    tbody.innerHTML = '<tr><td colspan="5">No teachers yet. Send an invitation above.</td></tr>';
    return;
  }

  users.forEach((u) => {
    const tr = document.createElement('tr');
    const nameTd = document.createElement('td');
    nameTd.innerHTML = `<strong>${escapeHtml(u.name || '—')}</strong>`;
    const emailTd = document.createElement('td');
    emailTd.textContent = u.email;
    const statusTd = document.createElement('td');
    statusTd.innerHTML = u.invitePending
      ? '<span class="adm-tag adm-status-pending">Pending setup</span>'
      : '<span class="adm-tag adm-status-active">Active</span>';
    const subTd = document.createElement('td');
    subTd.appendChild(buildSubjectEditor(u, (subjects) => saveTeacherSubjects(u._id, subjects)));
    const actTd = document.createElement('td');

    if (state.isMainAdmin) {
      const demote = document.createElement('button');
      demote.type = 'button';
      demote.className = 'btn ghost sm';
      demote.textContent = 'Make student';
      demote.addEventListener('click', async () => {
        if (!confirm(`Remove teacher role from ${u.email}?`)) return;
        await api(`/api/admin/users/${u._id}`, {
          method: 'PATCH',
          body: JSON.stringify({ email: state.email, role: 'student', assignedSubjects: [] })
        });
        toast('User is now a student.');
        await loadTeachers();
        await loadStudents();
      });
      actTd.appendChild(demote);
    }

    tr.append(nameTd, emailTd, statusTd, subTd, actTd);
    tbody.appendChild(tr);
  });
}

async function loadCurriculumSubjectsForInvite() {
  const data = await api('/api/admin/curriculum-subjects');
  populateSubjectMultiselect(data.subjects || []);
}

function populateSubjectMultiselect(subjects) {
  const dropdown = $('inviteSubjectsDropdown');
  const label = $('inviteSubjectsLabel');
  if (!dropdown || !label) return;

  dropdown.innerHTML = '';
  subjects.forEach((name) => {
    const option = document.createElement('label');
    option.className = 'adm-multiselect-option';
    const checkbox = document.createElement('input');
    checkbox.type = 'checkbox';
    checkbox.value = name;
    checkbox.addEventListener('change', () => updateSubjectMultiselectLabel());
    const span = document.createElement('span');
    span.textContent = name;
    option.append(checkbox, span);
    dropdown.appendChild(option);
  });

  updateSubjectMultiselectLabel();
}

function getSelectedInviteSubjects() {
  const dropdown = $('inviteSubjectsDropdown');
  if (!dropdown) return [];
  return [...dropdown.querySelectorAll('input[type="checkbox"]:checked')].map((cb) => cb.value);
}

function updateSubjectMultiselectLabel() {
  const label = $('inviteSubjectsLabel');
  if (!label) return;
  const selected = getSelectedInviteSubjects();
  if (!selected.length) {
    label.textContent = 'Select subjects…';
    label.classList.add('is-placeholder');
    return;
  }
  label.textContent = selected.length === 1 ? selected[0] : `${selected.length} subjects selected`;
  label.classList.remove('is-placeholder');
}

function resetSubjectMultiselect() {
  const dropdown = $('inviteSubjectsDropdown');
  if (!dropdown) return;
  dropdown.querySelectorAll('input[type="checkbox"]').forEach((cb) => {
    cb.checked = false;
  });
  updateSubjectMultiselectLabel();
  closeSubjectMultiselect();
}

function openSubjectMultiselect() {
  const trigger = $('inviteSubjectsTrigger');
  const dropdown = $('inviteSubjectsDropdown');
  if (!trigger || !dropdown) return;
  dropdown.hidden = false;
  trigger.setAttribute('aria-expanded', 'true');
}

function closeSubjectMultiselect() {
  const trigger = $('inviteSubjectsTrigger');
  const dropdown = $('inviteSubjectsDropdown');
  if (!trigger || !dropdown) return;
  dropdown.hidden = true;
  trigger.setAttribute('aria-expanded', 'false');
}

function bindSubjectMultiselect() {
  const trigger = $('inviteSubjectsTrigger');
  const root = $('inviteSubjectsMultiselect');
  if (!trigger || !root) return;

  trigger.addEventListener('click', (e) => {
    e.stopPropagation();
    const dropdown = $('inviteSubjectsDropdown');
    if (dropdown?.hidden) openSubjectMultiselect();
    else closeSubjectMultiselect();
  });

  document.addEventListener('click', (e) => {
    if (!root.contains(e.target)) closeSubjectMultiselect();
  });
}

async function submitTeacherInvite(event) {
  event.preventDefault();
  const name = $('inviteName').value.trim();
  const email = $('inviteEmail').value.trim();
  const assignedSubjects = getSelectedInviteSubjects();

  if (!assignedSubjects.length) {
    toast('Select at least one subject.', true);
    return;
  }

  const btn = $('inviteSubmitBtn');
  btn.disabled = true;
  btn.textContent = 'Sending…';
  try {
    const result = await api('/api/admin/teachers/invite', {
      method: 'POST',
      body: JSON.stringify({ name, teacherEmail: email, assignedSubjects })
    });
    const successMsg = result.emailSent
      ? `✅ Invitation email sent to ${email}!`
      : (result.message || 'Invitation created.');
    toast(successMsg);
    showSuccess(btn, 'Send invitation');
    const dev = $('inviteDevLink');
    if (result.inviteUrl && dev) {
      dev.hidden = false;
      dev.innerHTML = `<strong>Dev setup link (SMTP off):</strong> <a href="${escapeHtml(result.inviteUrl)}">${escapeHtml(result.inviteUrl)}</a>`;
    } else if (dev) {
      dev.hidden = true;
    }
    $('teacherInviteForm').reset();
    resetSubjectMultiselect();
    await loadTeachers();
  } catch (err) {
    toast(err.message, true);
  } finally {
    btn.disabled = false;
    if (btn.textContent === 'Sending…') btn.textContent = 'Send invitation';
  }
}

function renderSubadminsTable(users) {
  const all = users.filter((u) => u.role === 'sub_admin' || u.role === 'admin');
  $('subadminsCount').textContent = all.length;
  const tbody = $('subadminsTable');
  tbody.innerHTML = '';

  if (!all.length) {
    tbody.innerHTML = '<tr><td colspan="5">No administrators yet. Send an invitation above.</td></tr>';
    return;
  }

  all.forEach((u) => {
    const tr = document.createElement('tr');
    const statusHtml = u.role === 'admin'
      ? '<span class="adm-tag adm-status-active">Active</span>'
      : u.invitePending
        ? '<span class="adm-tag adm-status-pending">Pending setup</span>'
        : '<span class="adm-tag adm-status-active">Active</span>';
    tr.innerHTML = `
      <td><strong>${escapeHtml(u.name || '—')}</strong></td>
      <td>${escapeHtml(u.email)}</td>
      <td>${statusHtml}</td>
      <td><span class="adm-tag">${u.role}</span></td>
      <td>${formatDate(u.createdAt)}</td>
    `;
    tbody.appendChild(tr);
  });
}

async function submitAdminInvite(event) {
  event.preventDefault();
  const name = $('adminInviteName').value.trim();
  const email = $('adminInviteEmail').value.trim();

  const btn = $('adminInviteSubmitBtn');
  btn.disabled = true;
  btn.textContent = 'Sending…';
  try {
    const result = await api('/api/admin/admins/invite', {
      method: 'POST',
      body: JSON.stringify({ name, adminEmail: email })
    });
    const successMsg = result.emailSent
      ? `✅ Invitation email sent to ${email}!`
      : (result.message || 'Invitation created.');
    toast(successMsg);
    showSuccess(btn, 'Send invitation');
    const dev = $('adminInviteDevLink');
    if (result.inviteUrl && dev) {
      dev.hidden = false;
      dev.innerHTML = `<strong>Dev setup link (SMTP off):</strong> <a href="${escapeHtml(result.inviteUrl)}">${escapeHtml(result.inviteUrl)}</a>`;
    } else if (dev) {
      dev.hidden = true;
    }
    $('adminInviteForm').reset();
    await loadSubadmins();
  } catch (err) {
    toast(err.message, true);
  } finally {
    btn.disabled = false;
    if (btn.textContent === 'Sending…') btn.textContent = 'Send invitation';
  }
}

async function loadStudents() {
  const users = await api('/api/admin/users?role=student');
  renderStudentsTable(users);
}

async function loadTeachers() {
  const users = await api('/api/admin/users?role=teacher');
  renderTeachersTable(users);
}

async function loadSubadmins() {
  const users = await api('/api/admin/users?role=sub_admin');
  const admins = state.isMainAdmin ? await api('/api/admin/users?role=admin') : [];
  renderSubadminsTable([...users, ...admins.filter((a) => a.role === 'admin')]);
}

function escapeHtml(s) {
  const d = document.createElement('div');
  d.textContent = s ?? '';
  return d.innerHTML;
}

function showDashTab(name) {
  document.querySelectorAll('.adm-subtab').forEach((btn) => {
    btn.classList.toggle('is-active', btn.dataset.dash === name);
  });
  document.querySelectorAll('.adm-dash-view').forEach((view) => {
    view.classList.toggle('is-active', view.id === `dash-${name}`);
    view.hidden = view.id !== `dash-${name}`;
  });
}

function showMainPanel(name) {
  document.querySelectorAll('.adm-nav-btn').forEach((btn) => {
    btn.classList.toggle('is-active', btn.dataset.panel === name);
  });
  document.querySelectorAll('.adm-panel').forEach((panel) => {
    const active = panel.id === `panel-${name}`;
    panel.classList.toggle('is-active', active);
    panel.hidden = !active;
  });

  if (name === 'student' && !state.iframeStudentLoaded) {
    $('iframeStudent').src = 'main.html';
    state.iframeStudentLoaded = true;
  }
  if (name === 'teacher' && !state.iframeTeacherLoaded) {
    $('iframeTeacher').src = 'teacher.html';
    state.iframeTeacherLoaded = true;
  }
}

function bindEvents() {
  bindSubjectMultiselect();

  document.querySelectorAll('.adm-nav-btn').forEach((btn) => {
    btn.addEventListener('click', () => showMainPanel(btn.dataset.panel));
  });

  document.querySelectorAll('.adm-subtab').forEach((btn) => {
    btn.addEventListener('click', async () => {
      const tab = btn.dataset.dash;
      showDashTab(tab);
      if (tab === 'students') await loadStudents();
      if (tab === 'teachers') {
        if (state.isMainAdmin) await loadCurriculumSubjectsForInvite();
        await loadTeachers();
      }
      if (tab === 'subadmins') await loadSubadmins();
    });
  });

  $('admLogout')?.addEventListener('click', () => {
    sessionStorage.clear();
    redirectLogin();
  });

  $('teacherInviteForm')?.addEventListener('submit', submitTeacherInvite);
  $('adminInviteForm')?.addEventListener('submit', submitAdminInvite);

  $('leaderboardFilter')?.addEventListener('change', (e) => {
    renderLeaderboard(e.target.value);
  });
}

async function init() {
  bindEvents();
  try {
    if (!(await requireAdmin())) return;
    await loadStats();
    showDashTab('stats');

    const redirect = sessionStorage.getItem('adm_redirect');
    if (redirect === 'students') {
      sessionStorage.removeItem('adm_redirect');
      showMainPanel('dashboard');
      showDashTab('students');
      await loadStudents();
    }
  } catch (err) {
    console.error(err);
    toast(err.message || 'Failed to load admin console.', true);
  }
}

document.addEventListener('DOMContentLoaded', init);
