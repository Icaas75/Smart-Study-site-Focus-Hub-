/**
 * Teacher portal — two columns, tree navigation, per-lesson edit + quiz builder
 */

/** Same-origin when served by Express on :3001; otherwise point at the API server */
function resolveApiBase() {
  const { protocol, hostname, port } = window.location;
  if (protocol === 'file:') return 'http://127.0.0.1:3001';
  const host = hostname === 'localhost' ? '127.0.0.1' : hostname;
  if (port === '3001') return '';
  return `http://${host}:3001`;
}

const API_BASE = resolveApiBase();

const state = {
  email: '',
  curriculum: {},
  assignedSubjects: [],
  dirty: false,
  isTeacher: false,
  canAccessAdmin: false,
  loading: false,
  subject: null,
  unitIndex: null,
  expanded: new Set(),
  editing: new Set(),
  editingQuiz: new Set(),
  openQuizLesson: null,
  quizAddFormOpen: false
};

const $ = (id) => document.getElementById(id);

let dragLessonFrom = null;

/** Teachers may edit only assigned subjects; admins may edit all. */
function canEditSubject(name) {
  if (!name) return false;
  if (state.canAccessAdmin) return true;
  if (!state.isTeacher) return false;
  return (state.assignedSubjects || []).includes(name);
}

function canEditNow() {
  return state.subject != null && canEditSubject(state.subject);
}

function refreshEditControls() {
  const editable = canEditNow();
  const ids = ['tpPublish', 'tpAddLesson'];
  ids.forEach((id) => {
    const el = $(id);
    if (!el) return;
    if (id === 'tpPublish') el.disabled = !state.isTeacher && !state.canAccessAdmin;
    else el.disabled = !editable;
  });

  const addSubjectBlock = document.querySelector('.tp-add-subject');
  const addSubjectBtn = $('tpAddSubject');
  const showAddSubject = state.canAccessAdmin;
  if (addSubjectBlock) addSubjectBlock.hidden = !showAddSubject;
  if (addSubjectBtn) addSubjectBtn.hidden = !showAddSubject;

  const roBanner = $('tpReadOnlyBanner');
  if (roBanner) {
    const readOnly = state.isTeacher && state.subject && !canEditSubject(state.subject);
    roBanner.hidden = !readOnly;
    if (readOnly) {
      roBanner.textContent = `View only — you can browse "${state.subject}" but only edit: ${(state.assignedSubjects || []).join(', ') || 'your assigned subjects'}.`;
    }
  }
}

/** @param {string} name ionicon name */
function ion(name) {
  const el = document.createElement('ion-icon');
  el.setAttribute('name', name);
  el.setAttribute('aria-hidden', 'true');
  return el;
}

function createIconButton(iconName, title, className, onClick, { stopProp = true } = {}) {
  const btn = document.createElement('button');
  btn.type = 'button';
  btn.className = className;
  btn.title = title;
  btn.setAttribute('aria-label', title);
  btn.appendChild(ion(iconName));
  if (onClick) {
    btn.addEventListener('click', (e) => {
      if (stopProp) e.stopPropagation();
      onClick(e);
    });
  }
  return btn;
}

function createTrashButton(title, onClick) {
  return createIconButton('trash-outline', title, 'tp-icon-btn tp-icon-btn--danger', onClick);
}

function createDragHandle(lessonIndex) {
  const handle = document.createElement('span');
  handle.className = 'tp-drag-handle';
  handle.title = 'Drag to reorder lesson';
  handle.setAttribute('aria-label', 'Drag to reorder lesson');
  handle.draggable = true;
  handle.appendChild(ion('reorder-three-outline'));
  handle.addEventListener('dragstart', (e) => {
    dragLessonFrom = lessonIndex;
    e.dataTransfer.effectAllowed = 'move';
    e.dataTransfer.setData('text/plain', String(lessonIndex));
    const card = handle.closest('.tp-lesson-card');
    if (card) card.classList.add('is-dragging');
  });
  handle.addEventListener('dragend', () => {
    dragLessonFrom = null;
    document.querySelectorAll('.tp-lesson-card').forEach((c) => {
      c.classList.remove('is-dragging', 'is-drag-over');
    });
  });
  return handle;
}

function toast(msg, isError = false) {
  const el = $('tpToast');
  if (!el) return;
  el.textContent = msg;
  el.classList.toggle('is-error', isError);
  el.hidden = false;
  clearTimeout(toast._t);
  toast._t = setTimeout(() => { el.hidden = true; }, 3000);
}

function setDirty(v = true) {
  state.dirty = v;
  $('tpDirty').hidden = !v;
}

function escapeHtml(s) {
  const d = document.createElement('div');
  d.textContent = s ?? '';
  return d.innerHTML;
}

function getUnit() {
  if (state.subject == null || state.unitIndex == null) return null;
  const sub = state.curriculum[state.subject];
  if (!sub?.units) return null;
  return sub.units[state.unitIndex] ?? null;
}

/** Normalize API / Mongoose payload into a plain subject map */
function normalizeCurriculum(raw) {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return {};
  if (raw.data && typeof raw.data === 'object' && !Array.isArray(raw.data)) {
    return normalizeCurriculum(raw.data);
  }
  if (typeof raw.toObject === 'function') return normalizeCurriculum(raw.toObject());
  if (raw instanceof Map) return Object.fromEntries(raw);
  const out = {};
  for (const [key, val] of Object.entries(raw)) {
    if (key === '_id' || key === '__v' || key === 'key' || key === 'updatedAt' || key === 'updatedBy') continue;
    out[key] = val;
  }
  return Object.keys(out).length ? out : raw;
}

function setTreeStatus(message, type = '') {
  const el = $('tpTreeStatus');
  if (!el) return;
  el.textContent = message;
  el.className = 'tp-tree-status' + (type ? ` is-${type}` : '');
  el.hidden = false;
}

function hideTreeStatus() {
  const el = $('tpTreeStatus');
  if (el) el.hidden = true;
}

function setTeacherSession({ isTeacher, canAccessAdmin, assignedSubjects }) {
  state.isTeacher = Boolean(isTeacher);
  state.canAccessAdmin = Boolean(canAccessAdmin);
  state.assignedSubjects = assignedSubjects || [];
  refreshEditControls();
}

function syncSessionRole(role) {
  try {
    const user = getSessionUser();
    if (!user) return;
    user.role = role;
    sessionStorage.setItem('fsh_user', JSON.stringify(user));
  } catch { /* ignore */ }
}

// --- API ---

function getSessionUser() {
  try {
    return JSON.parse(sessionStorage.getItem('fsh_user') || 'null');
  } catch {
    return null;
  }
}

async function checkTeacherAccess() {
  if (!state.email) return false;

  try {
    const res = await fetch(`${API_BASE}/api/me?email=${encodeURIComponent(state.email)}`);
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || 'Could not verify account');
    $('tpUser').textContent = data.name ? `${data.name}` : state.email;
    if (!data.isTeacher && !data.canAccessAdmin) {
      setTeacherSession({ isTeacher: false, canAccessAdmin: false, assignedSubjects: [] });
      return false;
    }
    if (data.isTeacher) syncSessionRole('teacher');
    setTeacherSession({
      isTeacher: data.isTeacher,
      canAccessAdmin: data.canAccessAdmin,
      assignedSubjects: data.assignedSubjects || []
    });
    const subHint = state.assignedSubjects.length
      ? `You can edit: ${state.assignedSubjects.join(', ')}. Other subjects are view-only.`
      : data.canAccessAdmin
        ? 'Admin — full edit access.'
        : 'No subjects assigned yet — contact admin.';
    toast(`Teacher portal ready. ${subHint}`);
    return true;
  } catch (err) {
    setTeacherSession({ isTeacher: false, canAccessAdmin: false, assignedSubjects: [] });
    toast(err.message || 'Teacher check failed.', true);
    return false;
  }
}

async function loadCurriculum() {
  state.loading = true;
  setTreeStatus('Loading subjects from database…', 'loading');

  let res;
  try {
    const q = state.email ? `?email=${encodeURIComponent(state.email)}` : '';
    res = await fetch(`${API_BASE}/api/curriculum${q}`, { cache: 'no-store' });
  } catch (err) {
    state.loading = false;
    const hint = API_BASE
      ? `Cannot reach server at ${API_BASE}. Run npm run dev and open http://localhost:3001/teacher.html`
      : 'Cannot reach server. Run npm run dev.';
    setTreeStatus(hint, 'error');
    throw new Error(hint);
  }

  if (!res.ok) {
    state.loading = false;
    const errBody = await res.json().catch(() => ({}));
    const msg = errBody.error || `Failed to load curriculum (${res.status})`;
    setTreeStatus(msg, 'error');
    throw new Error(msg);
  }

  const payload = await res.json();
  state.curriculum = normalizeCurriculum(payload.curriculum);
  state.assignedSubjects = payload.editableSubjects || payload.assignedSubjects || state.assignedSubjects || [];
  state.dirty = false;
  $('tpDirty').hidden = true;
  state.loading = false;
  hideTreeStatus();

  const subjects = Object.keys(state.curriculum);
  if (!subjects.length && state.isTeacher && state.assignedSubjects?.length === 0) {
    setTreeStatus('No subjects assigned to you. Ask the main admin to assign subjects in Admin → Teachers.', 'error');
    renderTree();
    renderLessonsPanel();
    return;
  }
  if (!subjects.length) {
    setTreeStatus('Database is empty. Add a subject or run npm run seed.', 'error');
    renderTree();
    renderLessonsPanel();
    return;
  }

  subjects.forEach((name) => state.expanded.add(name));

  if (state.subject == null || !state.curriculum[state.subject]) {
    state.subject = subjects[0];
    state.unitIndex = null;
  }

  const units = state.curriculum[state.subject]?.units || [];
  if (units.length && state.unitIndex == null) {
    state.unitIndex = 0;
  }

  renderTree();
  renderLessonsPanel();
  refreshEditControls();
  toast(`Loaded ${subjects.length} subject${subjects.length === 1 ? '' : 's'} from database.`);
}

async function publishCurriculum() {
  if (!state.isTeacher && !state.canAccessAdmin) throw new Error('Teacher access required to publish.');
  const res = await fetch(`${API_BASE}/api/curriculum`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email: state.email, curriculum: state.curriculum })
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || 'Publish failed');
  state.curriculum = data.curriculum || state.curriculum;
  setDirty(false);
  toast('Published to database.');
  renderTree();
  renderLessonsPanel();
}

// --- Left tree (VS Code style) ---

function renderTree() {
  const tree = $('tpTree');
  if (!tree) return;

  tree.innerHTML = '';

  if (state.loading) return;

  const subjects = Object.keys(state.curriculum);

  if (!subjects.length) {
    tree.innerHTML = '<p class="tp-tree-empty">No subjects in database yet.</p>';
    return;
  }

  hideTreeStatus();

  subjects.forEach((name) => {
    const wrap = document.createElement('div');
    wrap.className = 'tp-tree-subject' + (state.expanded.has(name) ? ' is-expanded' : '');

    const row = document.createElement('div');
    row.className = 'tp-tree-row';

    const chevron = document.createElement('span');
    chevron.className = 'tp-tree-chevron';
    chevron.appendChild(ion('chevron-forward-outline'));
    const icon = document.createElement('span');
    icon.className = 'tp-tree-icon';
    icon.appendChild(ion('folder-outline'));
    const label = document.createElement('span');
    label.className = 'tp-tree-label';
    label.textContent = name;

    row.append(chevron, icon, label);
    if (canEditSubject(name)) {
      row.appendChild(createTrashButton('Delete subject', () => deleteSubject(name)));
    } else if (state.isTeacher && !canEditSubject(name)) {
      const badge = document.createElement('span');
      badge.className = 'tp-readonly-tag';
      badge.textContent = 'View only';
      row.appendChild(badge);
    }
    row.addEventListener('click', (e) => {
      if (e.target.closest('.tp-icon-btn')) return;
      e.stopPropagation();
      if (state.subject !== name) {
        state.unitIndex = null;
        state.editing.clear();
        state.editingQuiz.clear();
        state.openQuizLesson = null;
        state.quizAddFormOpen = false;
      }
      state.subject = name;
      if (state.expanded.has(name)) state.expanded.delete(name);
      else state.expanded.add(name);
      renderTree();
      renderLessonsPanel();
      refreshEditControls();
    });

    const unitsWrap = document.createElement('div');
    unitsWrap.className = 'tp-tree-units';

    const units = state.curriculum[name].units || [];
    units.forEach((unit, idx) => {
      const isSelected = state.subject === name && state.unitIndex === idx;
      const unitRow = document.createElement('div');
      unitRow.className = 'tp-tree-unit';

      const uRow = document.createElement('div');
      uRow.className = 'tp-tree-row' + (isSelected ? ' is-selected' : '');

      const uChevron = document.createElement('span');
      uChevron.className = 'tp-tree-chevron tp-tree-chevron--spacer';
      const uIcon = document.createElement('span');
      uIcon.className = 'tp-tree-icon';
      uIcon.appendChild(ion('document-text-outline'));

      if (isSelected && canEditNow()) {
        const uInput = document.createElement('input');
        uInput.type = 'text';
        uInput.className = 'tp-tree-unit-input';
        uInput.value = unit.title || `Unit ${idx + 1}`;
        uInput.addEventListener('click', (e) => e.stopPropagation());
        uInput.addEventListener('change', () => {
          unit.title = uInput.value.trim() || `Unit ${idx + 1}`;
          setDirty();
          renderLessonsPanel();
        });
        uRow.append(uChevron, uIcon, uInput);
      } else {
        const uLabel = document.createElement('span');
        uLabel.className = 'tp-tree-label';
        uLabel.textContent = unit.title || `Unit ${idx + 1}`;
        uRow.append(uChevron, uIcon, uLabel);
      }

      if (canEditSubject(name)) {
        uRow.appendChild(createTrashButton('Delete unit', () => deleteUnit(name, idx)));
      }

      uRow.addEventListener('click', (e) => {
        if (e.target.closest('.tp-icon-btn') || e.target.classList.contains('tp-tree-unit-input')) return;
        e.stopPropagation();
        state.subject = name;
        state.unitIndex = idx;
        state.expanded.add(name);
        state.editing.clear();
        state.editingQuiz.clear();
        state.openQuizLesson = null;
        state.quizAddFormOpen = false;
        renderTree();
        renderLessonsPanel();
      });

      unitRow.appendChild(uRow);
      unitsWrap.appendChild(unitRow);
    });

    if (canEditSubject(name)) {
      const addUnit = document.createElement('button');
      addUnit.type = 'button';
      addUnit.className = 'tp-tree-add-unit';
      addUnit.textContent = '+ Add unit';
      addUnit.addEventListener('click', (e) => {
        e.stopPropagation();
        if (!state.curriculum[name].units) state.curriculum[name].units = [];
        const n = state.curriculum[name].units.length + 1;
        state.curriculum[name].units.push({ title: `Unit ${n}`, lessons: [], quiz: [] });
        state.subject = name;
        state.unitIndex = state.curriculum[name].units.length - 1;
        state.expanded.add(name);
        setDirty();
        renderTree();
        renderLessonsPanel();
        toast('Unit added.');
      });
      unitsWrap.appendChild(addUnit);
    }

    wrap.append(row, unitsWrap);
    tree.appendChild(wrap);
  });
}

function deleteSubject(name) {
  if (!canEditSubject(name)) {
    toast('You cannot delete this subject.', true);
    return;
  }
  if (!confirm(`Delete subject "${name}" and all its units, lessons, and quizzes?`)) return;
  delete state.curriculum[name];
  const subjects = Object.keys(state.curriculum);
  state.subject = subjects[0] || null;
  state.unitIndex = subjects.length ? 0 : null;
  state.editing.clear();
  state.editingQuiz.clear();
  state.openQuizLesson = null;
  setDirty();
  renderTree();
  renderLessonsPanel();
  toast(`Subject "${name}" removed.`);
}

function deleteUnit(subjectName, idx) {
  if (!canEditSubject(subjectName)) {
    toast('You cannot delete units in this subject.', true);
    return;
  }
  const units = state.curriculum[subjectName]?.units;
  if (!units) return;
  const title = units[idx]?.title || `Unit ${idx + 1}`;
  if (!confirm(`Delete unit "${title}"?`)) return;
  units.splice(idx, 1);
  if (state.subject === subjectName) {
    if (state.unitIndex >= units.length) state.unitIndex = Math.max(0, units.length - 1);
    if (!units.length) state.unitIndex = null;
  }
  state.editing.clear();
  state.editingQuiz.clear();
  state.openQuizLesson = null;
  setDirty();
  renderTree();
  renderLessonsPanel();
  toast('Unit removed.');
}

// --- Right panel: lessons column ---

function renderLessonsPanel() {
  const container = $('tpLessons');
  const empty = $('tpEmpty');
  const unit = getUnit();

  container.innerHTML = '';

  if (!unit) {
    $('tpBreadcrumb').textContent = 'Select a unit from the left';
    $('tpUnitHeading').textContent = 'Lessons';
    $('tpUnitHeading').hidden = false;
    $('tpUnitTitleInput').hidden = true;
    $('tpAddLesson').disabled = true;
    empty.hidden = false;
    return;
  }

  empty.hidden = true;
  refreshEditControls();

  $('tpBreadcrumb').textContent = `${state.subject} › ${unit.title || 'Unit'}`;

  const titleInput = $('tpUnitTitleInput');
  const titleHeading = $('tpUnitHeading');
  if (canEditNow()) {
    titleInput.hidden = false;
    titleHeading.hidden = true;
    titleInput.value = unit.title || '';
    titleInput.onchange = () => {
      unit.title = titleInput.value.trim() || 'Unit';
      setDirty();
      renderTree();
      $('tpBreadcrumb').textContent = `${state.subject} › ${unit.title}`;
    };
  } else {
    titleInput.hidden = true;
    titleHeading.hidden = false;
    titleHeading.textContent = unit.title || 'Unit lessons';
  }

  if (!Array.isArray(unit.lessons)) unit.lessons = [];
  if (!Array.isArray(unit.quiz)) unit.quiz = [];

  if (!unit.lessons.length) {
    container.innerHTML = '<p class="tp-empty" style="display:block">No lessons in this unit yet. Click “Add lesson” to create one.</p>';
    return;
  }

  unit.lessons.forEach((lesson, lessonIndex) => {
    container.appendChild(buildLessonCard(lesson, lessonIndex, unit));
  });

  setupLessonDragDrop(container);
}

function remapLessonIndexSet(set, removedIndex) {
  const next = new Set();
  set.forEach((i) => {
    if (i < removedIndex) next.add(i);
    else if (i > removedIndex) next.add(i - 1);
  });
  return next;
}

function deleteLesson(lessonIndex) {
  if (!canEditNow()) {
    toast('You cannot edit lessons in this subject.', true);
    return;
  }
  const unit = getUnit();
  if (!unit?.lessons?.[lessonIndex]) return;
  if (!confirm(`Delete lesson "${unit.lessons[lessonIndex].title || 'Untitled'}"?`)) return;

  unit.lessons.splice(lessonIndex, 1);
  state.editing = remapLessonIndexSet(state.editing, lessonIndex);
  if (state.openQuizLesson === lessonIndex) state.openQuizLesson = null;
  else if (state.openQuizLesson > lessonIndex) state.openQuizLesson -= 1;

  setDirty();
  renderLessonsPanel();
  toast('Lesson deleted.');
}

function reorderLessons(fromIndex, toIndex) {
  const unit = getUnit();
  if (!unit?.lessons || fromIndex === toIndex) return;
  const [moved] = unit.lessons.splice(fromIndex, 1);
  unit.lessons.splice(toIndex, 0, moved);

  state.editing.clear();
  state.editingQuiz.clear();
  if (state.openQuizLesson !== null) {
    if (state.openQuizLesson === fromIndex) state.openQuizLesson = toIndex;
    else if (fromIndex < state.openQuizLesson && toIndex >= state.openQuizLesson) state.openQuizLesson -= 1;
    else if (fromIndex > state.openQuizLesson && toIndex <= state.openQuizLesson) state.openQuizLesson += 1;
  }

  setDirty();
  renderLessonsPanel();
}

function setupLessonDragDrop(container) {
  if (!canEditNow()) return;

  container.querySelectorAll('.tp-lesson-card').forEach((card) => {
    const toIndex = Number(card.dataset.lessonIndex);

    card.addEventListener('dragover', (e) => {
      e.preventDefault();
      e.dataTransfer.dropEffect = 'move';
      card.classList.add('is-drag-over');
    });
    card.addEventListener('dragleave', () => card.classList.remove('is-drag-over'));
    card.addEventListener('drop', (e) => {
      e.preventDefault();
      card.classList.remove('is-drag-over');
      const from = dragLessonFrom ?? Number(e.dataTransfer.getData('text/plain'));
      if (Number.isNaN(from) || from === toIndex) return;
      reorderLessons(from, toIndex);
      toast('Lesson order updated.');
    });
  });
}

function buildLessonCard(lesson, lessonIndex, unit) {
  const isEditing = state.editing.has(lessonIndex);
  const quizOpen = state.openQuizLesson === lessonIndex;

  const card = document.createElement('article');
  card.className = 'tp-lesson-card';
  card.dataset.lessonIndex = lessonIndex;

  const head = document.createElement('div');
  head.className = 'tp-lesson-head';

  const num = document.createElement('span');
  num.className = 'tp-lesson-num';
  num.textContent = String(lessonIndex + 1);

  const titleWrap = document.createElement('div');
  titleWrap.className = 'tp-lesson-title-wrap';
  const titleEl = document.createElement('h3');
  if (isEditing) {
    const titleInput = document.createElement('input');
    titleInput.type = 'text';
    titleInput.value = lesson.title || '';
    titleInput.dataset.field = 'title';
    titleEl.appendChild(titleInput);
  } else {
    titleEl.textContent = lesson.title || 'Untitled lesson';
  }
  titleWrap.appendChild(titleEl);

  const actions = document.createElement('div');
  actions.className = 'tp-card-actions';

  if (canEditNow()) {
    const editBtn = document.createElement('button');
    editBtn.type = 'button';
    editBtn.className = 'tp-edit-btn' + (isEditing ? ' is-save' : '');
    editBtn.textContent = isEditing ? 'Save' : 'Edit';
    editBtn.addEventListener('click', () => {
      if (isEditing) saveLesson(lessonIndex, card);
      else startEditLesson(lessonIndex);
    });
    actions.append(createDragHandle(lessonIndex), editBtn, createTrashButton('Delete lesson', () => deleteLesson(lessonIndex)));
  }

  head.append(num, titleWrap, actions);

  const body = document.createElement('div');
  body.className = 'tp-lesson-body';

  if (isEditing) {
    body.appendChild(fieldBlock('Content', textareaField(lesson.text, 'text')));
    body.appendChild(fieldBlock('Video URL', inputField(lesson.video, 'video', 'url')));
    body.appendChild(fieldBlock('Video credit', inputField(lesson.credit, 'credit')));
  } else {
    const text = document.createElement('p');
    text.className = 'tp-lesson-text';
    text.textContent = lesson.text || '(No content yet)';
    body.appendChild(text);

    if (lesson.video) {
      const vid = document.createElement('div');
      vid.innerHTML = `<div class="tp-field-label">Video</div>
        <a class="tp-lesson-video-link" href="${escapeHtml(lesson.video)}" target="_blank" rel="noopener">${escapeHtml(lesson.video)}</a>`;
      body.appendChild(vid);
    }
    if (lesson.credit) {
      const cred = document.createElement('p');
      cred.innerHTML = `<span class="tp-field-label">Credit</span> ${escapeHtml(lesson.credit)}`;
      body.appendChild(cred);
    }
  }

  const foot = document.createElement('div');
  foot.className = 'tp-lesson-foot';

  const buildQuizBtn = document.createElement('button');
  buildQuizBtn.type = 'button';
  buildQuizBtn.className = 'tp-build-quiz';
  buildQuizBtn.textContent = quizOpen ? 'Hide quiz builder' : 'Build a quiz';
  if (canEditNow()) {
    buildQuizBtn.addEventListener('click', () => {
      if (quizOpen) {
        state.openQuizLesson = null;
        state.quizAddFormOpen = false;
      } else {
        state.openQuizLesson = lessonIndex;
        state.quizAddFormOpen = !(unit.quiz?.length);
      }
      renderLessonsPanel();
    });
    foot.appendChild(buildQuizBtn);
  }

  const quizBuilder = buildQuizBuilder(unit, lessonIndex);
  if (quizOpen) quizBuilder.classList.add('is-open');

  card.append(head, body, foot, quizBuilder);
  return card;
}

function fieldBlock(label, el) {
  const wrap = document.createElement('div');
  const lbl = document.createElement('div');
  lbl.className = 'tp-field-label';
  lbl.textContent = label;
  wrap.append(lbl, el);
  return wrap;
}

function textareaField(value, field) {
  const ta = document.createElement('textarea');
  ta.dataset.field = field;
  ta.value = value || '';
  return ta;
}

function inputField(value, field, type = 'text') {
  const inp = document.createElement('input');
  inp.type = type;
  inp.dataset.field = field;
  inp.value = value || '';
  return inp;
}

function startEditLesson(lessonIndex) {
  state.editing.add(lessonIndex);
  renderLessonsPanel();
}

function saveLesson(lessonIndex, card) {
  const unit = getUnit();
  if (!unit?.lessons?.[lessonIndex]) return;

  const lesson = unit.lessons[lessonIndex];
  const titleInput = card.querySelector('[data-field="title"]');
  if (titleInput) lesson.title = titleInput.value.trim() || 'Untitled lesson';

  card.querySelectorAll('.tp-lesson-body [data-field]').forEach((el) => {
    lesson[el.dataset.field] = el.value.trim();
  });

  state.editing.delete(lessonIndex);
  setDirty();
  toast('Lesson saved locally. Click “Publish to database” when ready.');
  renderLessonsPanel();
}

function buildQuizQuestionCard(q, qi, unit, lessonIndex) {
  const isEditing = state.editingQuiz.has(qi);
  const card = document.createElement('article');
  card.className = 'tp-quiz-q-card';

  const head = document.createElement('div');
  head.className = 'tp-quiz-q-head';

  const titleEl = document.createElement('h3');
  if (isEditing) {
    const inp = document.createElement('input');
    inp.type = 'text';
    inp.dataset.qField = 'q';
    inp.value = q.q || '';
    titleEl.appendChild(inp);
  } else {
    titleEl.textContent = `Q${qi + 1}: ${q.q || 'Question'}`;
  }

  const titleWrap = document.createElement('div');
  titleWrap.className = 'tp-lesson-title-wrap';
  titleWrap.appendChild(titleEl);

  if (canEditNow()) {
    const editBtn = document.createElement('button');
    editBtn.type = 'button';
    editBtn.className = 'tp-edit-btn' + (isEditing ? ' is-save' : '');
    editBtn.textContent = isEditing ? 'Save' : 'Edit';
    editBtn.addEventListener('click', () => {
      if (isEditing) saveQuizQuestion(qi, card, unit, lessonIndex);
      else {
        state.editingQuiz.add(qi);
        renderLessonsPanel();
        state.openQuizLesson = lessonIndex;
      }
    });
    const actions = document.createElement('div');
    actions.className = 'tp-card-actions';
    actions.append(
      editBtn,
      createTrashButton('Delete question', () => {
        if (!confirm('Delete this question?')) return;
        unit.quiz.splice(qi, 1);
        state.editingQuiz = remapLessonIndexSet(state.editingQuiz, qi);
        setDirty();
        state.openQuizLesson = lessonIndex;
        renderLessonsPanel();
      })
    );
    head.append(titleWrap, actions);
  } else {
    head.appendChild(titleWrap);
  }

  const body = document.createElement('div');
  body.className = 'tp-quiz-q-body';

  if (isEditing) {
    (q.options || ['', '']).forEach((opt, oi) => {
      const row = document.createElement('div');
      row.className = 'tp-quiz-option-row';
      const lbl = document.createElement('span');
      lbl.className = 'tp-field-label';
      lbl.textContent = `Option ${oi + 1}`;
      const inp = document.createElement('input');
      inp.type = 'text';
      inp.dataset.qField = `opt-${oi}`;
      inp.value = opt;
      row.append(lbl, inp);
      body.appendChild(row);
    });
    const correctRow = document.createElement('div');
    correctRow.className = 'tp-quiz-form-row';
    correctRow.innerHTML = '<span class="tp-field-label">Correct index (0-based)</span>';
    const correctInp = document.createElement('input');
    correctInp.type = 'number';
    correctInp.min = '0';
    correctInp.dataset.qField = 'correct';
    correctInp.value = String(q.correct ?? 0);
    correctInp.style.width = '72px';
    correctRow.appendChild(correctInp);
    body.appendChild(correctRow);
  } else {
    (q.options || []).forEach((opt, j) => {
      const p = document.createElement('p');
      p.style.margin = '4px 0';
      p.innerHTML = (j === q.correct ? '<strong>✓ </strong>' : '') + escapeHtml(opt);
      body.appendChild(p);
    });
  }

  card.append(head, body);
  return card;
}

function saveQuizQuestion(qi, card, unit, lessonIndex) {
  const q = unit.quiz[qi];
  if (!q) return;
  const qInp = card.querySelector('[data-q-field="q"]');
  if (qInp) q.q = qInp.value.trim();
  const options = [];
  card.querySelectorAll('[data-q-field^="opt-"]').forEach((inp) => {
    const v = inp.value.trim();
    if (v) options.push(v);
  });
  if (!q.q || options.length < 2) {
    toast('Question and at least two options required.', true);
    return;
  }
  q.options = options;
  const correctInp = card.querySelector('[data-q-field="correct"]');
  let correct = Number(correctInp?.value);
  if (!Number.isFinite(correct) || correct < 0 || correct >= options.length) correct = 0;
  q.correct = correct;
  state.editingQuiz.delete(qi);
  setDirty();
  state.openQuizLesson = lessonIndex;
  state.quizAddFormOpen = false;
  renderLessonsPanel();
  toast('Question saved.');
}

function buildQuizAddForm(unit, lessonIndex) {
  const form = document.createElement('div');
  form.className = 'tp-quiz-form';
  form.innerHTML = `
    <input type="text" data-q="question" placeholder="Question" />
    <input type="text" data-q="o0" placeholder="Option A" />
    <input type="text" data-q="o1" placeholder="Option B" />
    <input type="text" data-q="o2" placeholder="Option C (optional)" />
    <input type="text" data-q="o3" placeholder="Option D (optional)" />
  `;
  const row = document.createElement('div');
  row.className = 'tp-quiz-form-row';
  const correctLbl = document.createElement('label');
  correctLbl.textContent = 'Correct (0-based):';
  const correctInp = document.createElement('input');
  correctInp.type = 'number';
  correctInp.min = '0';
  correctInp.value = '0';
  correctInp.style.width = '56px';
  correctInp.dataset.q = 'correct';

  const saveBtn = document.createElement('button');
  saveBtn.type = 'button';
  saveBtn.className = 'btn sm';
  saveBtn.textContent = 'Save question';
  saveBtn.addEventListener('click', () => {
    const question = form.querySelector('[data-q="question"]').value.trim();
    const options = ['o0', 'o1', 'o2', 'o3']
      .map((k) => form.querySelector(`[data-q="${k}"]`).value.trim())
      .filter(Boolean);
    if (!question || options.length < 2) {
      toast('Enter a question and at least two options.', true);
      return;
    }
    let correct = Number(correctInp.value);
    if (!Number.isFinite(correct) || correct < 0 || correct >= options.length) correct = 0;
    if (!Array.isArray(unit.quiz)) unit.quiz = [];
    unit.quiz.push({ q: question, options, correct });
    setDirty();
    state.openQuizLesson = lessonIndex;
    state.quizAddFormOpen = false;
    renderLessonsPanel();
    toast('Question added.');
  });

  row.append(correctLbl, correctInp, saveBtn);
  form.appendChild(row);
  return form;
}

function buildQuizBuilder(unit, lessonIndex) {
  const box = document.createElement('div');
  box.className = 'tp-quiz-builder';

  const heading = document.createElement('h4');
  heading.textContent = 'Unit quiz';
  const note = document.createElement('p');
  note.className = 'tp-quiz-builder-note';
  note.textContent = 'Applies to this whole unit (after all lessons in the student hub).';
  box.append(heading, note);

  const questionsWrap = document.createElement('div');
  questionsWrap.className = 'tp-quiz-questions';

  (unit.quiz || []).forEach((q, qi) => {
    questionsWrap.appendChild(buildQuizQuestionCard(q, qi, unit, lessonIndex));
  });
  box.appendChild(questionsWrap);

  const hasQuestions = (unit.quiz || []).length > 0;
  const showForm = !hasQuestions || state.quizAddFormOpen;

  if (showForm) {
    box.appendChild(buildQuizAddForm(unit, lessonIndex));
  } else {
    const addMore = document.createElement('button');
    addMore.type = 'button';
    addMore.className = 'btn ghost sm';
    addMore.textContent = 'Add question';
    addMore.addEventListener('click', () => {
      state.quizAddFormOpen = true;
      state.openQuizLesson = lessonIndex;
      renderLessonsPanel();
    });
    box.appendChild(addMore);
  }

  return box;
}

function addLesson() {
  if (!canEditNow()) {
    toast('Select an assigned subject to add lessons.', true);
    return;
  }
  const unit = getUnit();
  if (!unit) return;
  if (!Array.isArray(unit.lessons)) unit.lessons = [];
  const n = unit.lessons.length + 1;
  unit.lessons.push({
    title: `New lesson ${n}`,
    text: '',
    video: '',
    credit: ''
  });
  const newIndex = unit.lessons.length - 1;
  state.editing.add(newIndex);
  setDirty();
  renderLessonsPanel();
  toast('New lesson added — edit and save it.');
}

function addSubject() {
  if (!state.canAccessAdmin) {
    toast('Only admins can add new subjects.', true);
    return;
  }
  const name = $('tpSubjectInput').value.trim();
  if (!name) {
    toast('Enter a subject name.', true);
    return;
  }
  if (state.curriculum[name]) {
    toast('Subject already exists.', true);
    return;
  }
  state.curriculum[name] = { units: [] };
  state.expanded.add(name);
  state.subject = name;
  state.unitIndex = null;
  $('tpSubjectInput').value = '';
  setDirty();
  renderTree();
  renderLessonsPanel();
  toast(`Subject “${name}” added.`);
}

// --- Init ---

function bindEvents() {
  $('tpRefreshAccess')?.addEventListener('click', async () => {
    const ok = await checkTeacherAccess();
    if (!ok) toast('Still view-only. Add your email to TEACHER_EMAILS or run npm run make-teacher.', true);
  });

  $('tpRefresh')?.addEventListener('click', async () => {
    try {
      state.editing.clear();
      state.editingQuiz.clear();
      state.openQuizLesson = null;
      state.quizAddFormOpen = false;
      await loadCurriculum();
      await checkTeacherAccess();
    } catch (e) {
      toast(e.message, true);
    }
  });

  $('tpPublish')?.addEventListener('click', async () => {
    if (!state.isTeacher && !state.canAccessAdmin) {
      toast('You need teacher access to publish.', true);
      return;
    }
    try {
      await publishCurriculum();
    } catch (e) {
      toast(e.message, true);
    }
  });

  $('tpLogout')?.addEventListener('click', () => {
    sessionStorage.clear();
    window.location.href = 'login.html';
  });

  $('tpAddLesson')?.addEventListener('click', addLesson);
  $('tpAddSubject')?.addEventListener('click', () => $('tpSubjectInput').focus());
  $('tpSubjectConfirm')?.addEventListener('click', addSubject);
  $('tpSubjectInput')?.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') addSubject();
  });

  window.addEventListener('beforeunload', (e) => {
    if (state.dirty) {
      e.preventDefault();
      e.returnValue = '';
    }
  });
}

async function init() {
  bindEvents();
  setTeacherSession({ isTeacher: false, canAccessAdmin: false, assignedSubjects: [] });

  const user = getSessionUser();
  if (!user?.email) {
    window.location.href = 'login.html';
    return;
  }
  state.email = user.email;

  try {
    await loadCurriculum();
    await checkTeacherAccess();
  } catch (err) {
    console.error(err);
    if (!Object.keys(state.curriculum).length) {
      toast(err.message || 'Failed to load portal.', true);
    }
  }
}

document.addEventListener('DOMContentLoaded', init);
