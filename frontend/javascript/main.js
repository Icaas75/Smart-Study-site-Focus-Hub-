/***********************
 * 1) CURRICULUM (loaded from database)
 ***********************/
let CURRICULUM = {};

async function loadCurriculum() {
  const res = await fetch('/api/curriculum');
  if (!res.ok) throw new Error('Failed to load curriculum');
  const payload = await res.json();
  CURRICULUM = payload.curriculum || {};
  return CURRICULUM;
}

/****************************************
 * 2) BUILD SUBJECT TABS & UNITS SIDEBAR
 ****************************************/
const subjectTabs = document.getElementById('subjectTabs');


let current = {
  subject: null,
  unitIndex: 0,
  lessonIndex: 0
};

const STATE_KEY = 'fsh_last_position_v1';

/**
 * Saves the current subject, unit, and lesson index to sessionStorage.
 */
function saveCurrentState() {
  sessionStorage.setItem(STATE_KEY, JSON.stringify({
    subject: current.subject,
    unitIndex: current.unitIndex,
    lessonIndex: current.lessonIndex
  }));
}

const PROG_KEY = 'fsh_subject_progress_v3';

/**
 * Calculates and updates the UI for the progress bar.
 * Points: 20 for reaching the quiz, 80 for passing it.
 */
function updateProgress(type) {
  const progressData = JSON.parse(sessionStorage.getItem(PROG_KEY) || '{}');
  const sub = current.subject;
  const idx = current.unitIndex;
  const unit = CURRICULUM[sub].units[idx];

  if (!progressData[sub]) progressData[sub] = {};
  if (!progressData[sub][idx]) progressData[sub][idx] = { nav: 0, quiz: 0 };

  if (type === 'nav') {
    // Divide 20 points by the number of lessons in the unit
    const pointsPerClick = 20 / unit.lessons.length;
    // Increment the existing nav score, capping it at 20
    progressData[sub][idx].nav = Math.min(20, (progressData[sub][idx].nav || 0) + pointsPerClick);
  }
  
  if (type === 'quiz') progressData[sub][idx].quiz = 80;

  sessionStorage.setItem(PROG_KEY, JSON.stringify(progressData));
  renderSubjectProgress();
  if (typeof saveProgressToDatabase === 'function') {
    saveProgressToDatabase();
  }
}

/**
 * Updates the visual Progress Bar and % Label.
 */
function renderSubjectProgress() {
  const units = CURRICULUM[current.subject].units;
  const progressData = JSON.parse(sessionStorage.getItem(PROG_KEY) || '{}');
  const subjectData = progressData[current.subject] || {};

  let earnedPoints = 0;
  units.forEach((_, i) => {
    const u = subjectData[i] || { nav: 0, quiz: 0 };
    earnedPoints += (u.nav + u.quiz);
  });

  const percent = Math.round((earnedPoints / (units.length * 100)) * 100);
  
  const label = document.getElementById('percentageLabel');
  const bar = document.getElementById('overallProgressFill');
  
  if (label) label.textContent = `${percent}%`;
  if (bar) bar.style.width = `${percent}%`;
}

function getSubjectProgressPercent(subjectName) {
  const units = CURRICULUM[subjectName].units;
  const progressData = JSON.parse(sessionStorage.getItem(PROG_KEY) || '{}');
  const subjectData = progressData[subjectName] || {};

  let earnedPoints = 0;
  units.forEach((_, i) => {
    const u = subjectData[i] || { nav: 0, quiz: 0 };
    earnedPoints += (u.nav + u.quiz);
  });

  return Math.round((earnedPoints / (units.length * 100)) * 100);
}

function buildSubjectTabs(){
  subjectTabs.innerHTML = '';
  Object.keys(CURRICULUM).forEach((name, i)=>{
    const b = document.createElement('button');
    b.className = 'tab' + (i===0 ? ' active':'');
    b.textContent = name;
    b.addEventListener('click', ()=>loadSubject(name));
    subjectTabs.appendChild(b);
  });
}



/************************
 * 4) RENDER LESSON/QUIZ
 ************************/
const crumbSubject = document.getElementById('crumbSubject');
const crumbUnit    = document.getElementById('crumbUnit');
const crumbLesson  = document.getElementById('crumbLesson');
const lessonTitle  = document.getElementById('lessonTitle');
const lessonText   = document.getElementById('lessonText');
const ytFrame      = document.getElementById('ytFrame');
const videoCredit  = document.getElementById('videoCredit');

const quizSection  = document.getElementById('quizSection');
const quizForm     = document.getElementById('quizForm');
const quizTitle    = document.getElementById('quizTitle');
const quizResult   = document.getElementById('quizResult');
const submitQuiz   = document.getElementById('submitQuiz');
const retryQuiz    = document.getElementById('retryQuiz');

const prevBtn      = document.getElementById('prevBtn');
const nextBtn      = document.getElementById('nextBtn');

function loadSubject(name){
  document.querySelectorAll('.subjects .tab').forEach(t=>{
    t.classList.toggle('active', t.textContent===name);
  });
  
  // Hide dashboard view, show lesson pane and overall subject progress bar
  const dashSec = document.getElementById('dashboardSection');
  if (dashSec) dashSec.style.display = 'none';
  const progTrk = document.getElementById('subjectProgressTracker');
  if (progTrk) progTrk.style.display = 'flex';
  const lessonSec = document.getElementById('lesson');
  if (lessonSec) lessonSec.style.display = 'block';
  
  const dashLink = document.getElementById('dashboardLink');
  if (dashLink) dashLink.classList.remove('active');

  current.subject = name;
  current.unitIndex = 0;
  current.lessonIndex = 0;
  if (document.getElementById('nextUnitBtn')) document.getElementById('nextUnitBtn').style.display = 'none';
  renderLesson();
  current.lessonIndex = 0;
  renderLesson();
  renderSubjectProgress();
  saveCurrentState();
}

function setCrumbs(){
  const unit = CURRICULUM[current.subject].units[current.unitIndex];
  const lesson = unit.lessons[current.lessonIndex];
  crumbSubject.textContent = current.subject;
  crumbUnit.textContent = unit.title;
  crumbLesson.textContent = lesson ? lesson.title : 'Quiz';
}

function embedYouTube(url){
  let src = url;
  if (url.includes('watch?v=')) {
    const id = new URL(url).searchParams.get('v');
    src = `https://www.youtube.com/embed/${id}`;
  } else if (/^https:\/\/youtu\.be\//.test(url)) {
    src = `https://www.youtube.com/embed/${url.split('/').pop()}`;
  }
  ytFrame.src = src + '?rel=0';
}

function renderLesson(){
  quizSection.style.display = 'none';
  document.getElementById('lesson').style.display = 'block';
  const unit = CURRICULUM[current.subject].units[current.unitIndex];
  const lesson = unit.lessons[current.lessonIndex];
  setCrumbs();
  lessonTitle.textContent = lesson.title;
  lessonText.textContent  = lesson.text;
  embedYouTube(lesson.video);
  videoCredit.textContent = `Source: ${lesson.credit}`;
  prevBtn.disabled = (current.lessonIndex===0 && current.unitIndex===0);
  nextBtn.textContent = (current.lessonIndex === unit.lessons.length - 1) ? 'Go to Quiz →' : 'Next →';
}

function renderQuiz(){
  document.getElementById('lesson').style.display = 'none';
  quizSection.style.display = 'block';

  updateProgress('nav');

  quizResult.textContent = '';
  retryQuiz.style.display = 'none';

  if (document.getElementById('nextUnitBtn')) document.getElementById('nextUnitBtn').style.display = 'none';

  const unit = CURRICULUM[current.subject].units[current.unitIndex];
  quizTitle.textContent = `${unit.title} — Quiz`;
  quizForm.innerHTML = '';
  unit.quiz.forEach((item, i)=>{
    const wrap = document.createElement('div');
    wrap.className = 'q';
    wrap.dataset.qIndex = String(i);
    const q = document.createElement('div');
    q.className = 'q-text';
    q.textContent = `${i+1}. ${item.q}`;
    const opts = document.createElement('div'); opts.className='opts';
    item.options.forEach((op, j)=>{
      const id = `q${i}_o${j}`;
      const label = document.createElement('label');
      const radio = document.createElement('input'); radio.type='radio'; radio.name=`q${i}`; radio.value=j; radio.id=id;
      label.setAttribute('for', id); label.appendChild(radio); label.append(` ${op}`);
      opts.appendChild(label);
    });
    wrap.appendChild(q); wrap.appendChild(opts);
    quizForm.appendChild(wrap);
  });
}

prevBtn.addEventListener('click', ()=>{
  if (current.lessonIndex>0) {
    current.lessonIndex--;
    renderLesson();
  } else if (current.unitIndex>0) {
    current.unitIndex--; 
    const unit = CURRICULUM[current.subject].units[current.unitIndex];
    current.lessonIndex = unit.lessons.length-1;
    renderLesson();
    saveCurrentState();
  }
});

nextBtn.addEventListener('click', ()=>{
  const unit = CURRICULUM[current.subject].units[current.unitIndex];
  
  updateProgress('nav'); 

  if (current.lessonIndex < unit.lessons.length-1) {
    current.lessonIndex++;
    renderLesson();
  } else {
    renderQuiz();
  }
  saveCurrentState();
});

submitQuiz.addEventListener('click', ()=>{
  const units = CURRICULUM[current.subject].units;
  const unit = units[current.unitIndex];
  let score = 0;

  unit.quiz.forEach((item, i) => {
    const wrap = quizForm.querySelector(`[data-q-index="${i}"]`);
    const val = document.querySelector(`input[name="q${i}"]:checked`);
    const isCorrect = val && Number(val.value) === item.correct;

    if (wrap) {
      wrap.classList.remove('quiz-wrong', 'quiz-correct');
      if (!isCorrect) wrap.classList.add('quiz-wrong');
      else wrap.classList.add('quiz-correct');
    }

    if (isCorrect) score++;
  });

  quizResult.textContent = `You scored ${score} / ${unit.quiz.length}.`;
  
  // Requirement: Minimum 3 correct to pass and unlock the next unit
  if (score >= 3) {
    quizResult.style.color = "green";
    updateProgress('quiz'); 
    
    // Only show the "Next Unit" button if they passed
    if (current.unitIndex < units.length - 1) {
      showNextUnitButton(units);
    }
  } else {
    quizResult.style.color = "red";
    quizResult.textContent += " You need at least 3 correct to move to the next unit.";
    retryQuiz.style.display = 'inline-block';
    
    // Hide the Next Unit button if it was previously there
    const nextUnitBtn = document.getElementById('nextUnitBtn');
    if (nextUnitBtn) nextUnitBtn.style.display = 'none';
  }
});

// Helper function to keep code clean
function showNextUnitButton(units) {
  let nextUnitBtn = document.getElementById('nextUnitBtn');
  if (!nextUnitBtn) {
    nextUnitBtn = document.createElement('button');
    nextUnitBtn.id = 'nextUnitBtn';
    nextUnitBtn.className = 'btn';
    nextUnitBtn.style.marginLeft = '10px';
    submitQuiz.parentNode.appendChild(nextUnitBtn);
  }
  nextUnitBtn.textContent = `Start ${units[current.unitIndex + 1].title} →`;
  nextUnitBtn.style.display = 'inline-block';
  nextUnitBtn.onclick = () => {
    current.unitIndex++;
    current.lessonIndex = 0;
    nextUnitBtn.style.display = 'none';
    renderLesson();
  };
}

retryQuiz.addEventListener('click', ()=>renderQuiz());

/***********************
 * 5) DICTIONARY
 ***********************/
const dictInput   = document.getElementById('dictInput');
const dictLookup  = document.getElementById('dictLookup');
const dictResults = document.getElementById('dictResults');

// Dictionary Search function
async function performDictLookup(wordVal) {
  const word = (wordVal || dictInput.value || '').trim();
  if (!word) return;
  
  dictInput.value = word;
  dictResults.innerHTML = '';
  dictResults.textContent = 'Searching…';
  
  try {
    const res = await fetch(`https://api.dictionaryapi.dev/api/v2/entries/en/${encodeURIComponent(word)}`);
    const data = await res.json();
    dictResults.innerHTML = '';
    
    if (!Array.isArray(data)) { 
      dictResults.textContent = 'No results.'; 
      return; 
    }
    
    // Save to history on successful search
    addToDictHistory(word);
    
    data.forEach(entry => {
      entry.meanings?.forEach(m => {
        const div = document.createElement('div'); div.className = 'entry';
        const pos = document.createElement('div'); pos.className = 'pos'; pos.textContent = m.partOfSpeech || '';
        div.appendChild(pos);
        m.definitions?.slice(0, 4).forEach(d => {
          const def = document.createElement('div'); def.className = 'def'; def.textContent = '• ' + d.definition;
          div.appendChild(def);
        });
        dictResults.appendChild(div);
      });
    });
  } catch (e) { 
    dictResults.textContent = 'Error reaching dictionary service.'; 
  }
}

// Add word to history
function addToDictHistory(word) {
  let history = JSON.parse(sessionStorage.getItem('fsh_dict_history') || '[]');
  
  // Filter out existing and prepend
  history = history.filter(w => w.toLowerCase() !== word.toLowerCase());
  history.unshift(word);
  
  // Limit to 15 items
  if (history.length > 15) {
    history = history.slice(0, 15);
  }
  
  sessionStorage.setItem('fsh_dict_history', JSON.stringify(history));
  
  // Proactively save to database
  if (typeof saveProgressToDatabase === 'function') {
    saveProgressToDatabase();
  }
}

// Render dictionary history list
function renderDictHistory() {
  const historyList = document.getElementById("dictHistoryList");
  if (!historyList) return;
  
  const history = JSON.parse(sessionStorage.getItem('fsh_dict_history') || '[]');
  historyList.innerHTML = "";
  
  if (history.length === 0) {
    historyList.innerHTML = `<div style="text-align: center; color: var(--muted); padding: 20px; font-size: 12px;">No search history yet.</div>`;
    return;
  }
  
  history.forEach(word => {
    const item = document.createElement("div");
    item.className = "dict-history-item";
    item.innerHTML = `
      <span class="dict-history-word" style="flex: 1; text-align: left;">${word}</span>
      <button class="btn-delete-dict-history" title="Delete Search">
        <ion-icon name="close-outline"></ion-icon>
      </button>
    `;
    
    // Search when clicking word
    item.querySelector(".dict-history-word").addEventListener("click", () => {
      performDictLookup(word);
      document.getElementById("dictHistoryPanel").style.display = "none";
    });
    
    // Delete when clicking delete button
    item.querySelector(".btn-delete-dict-history").addEventListener("click", (e) => {
      e.stopPropagation();
      deleteDictHistoryItem(word);
    });
    
    historyList.appendChild(item);
  });
}

function deleteDictHistoryItem(word) {
  let history = JSON.parse(sessionStorage.getItem('fsh_dict_history') || '[]');
  history = history.filter(w => w.toLowerCase() !== word.toLowerCase());
  sessionStorage.setItem('fsh_dict_history', JSON.stringify(history));
  renderDictHistory();
  if (typeof saveProgressToDatabase === 'function') {
    saveProgressToDatabase();
  }
}

// Event Bindings
dictLookup.addEventListener('click', () => performDictLookup());
dictInput.addEventListener('keypress', (e) => {
  if (e.key === 'Enter') {
    performDictLookup();
  }
});

document.getElementById("dictHistoryBtn").addEventListener("click", () => {
  const panel = document.getElementById("dictHistoryPanel");
  if (panel.style.display === "none") {
    panel.style.display = "flex";
    renderDictHistory();
  } else {
    panel.style.display = "none";
  }
});

document.getElementById("closeDictHistoryBtn").addEventListener("click", () => {
  document.getElementById("dictHistoryPanel").style.display = "none";
});

document.getElementById("clearDictHistoryBtn").addEventListener("click", () => {
  if (confirm("Clear all search history?")) {
    sessionStorage.setItem('fsh_dict_history', '[]');
    renderDictHistory();
    if (typeof saveProgressToDatabase === 'function') {
      saveProgressToDatabase();
    }
  }
});


/*******************************
 * 6) CALCULATOR
 *******************************/
const calcDisplay = document.getElementById('calcDisplay');
const calcOut     = document.getElementById('calcOut');

document.querySelectorAll('#calculator .keys button').forEach(btn=>{
  const ins = btn.getAttribute('data-insert');
  const act = btn.getAttribute('data-action');
  if (ins) btn.addEventListener('click', ()=> { calcDisplay.value += (ins==='pi'?'π':ins==='e'?'ℯ':ins); calcDisplay.focus(); });
  else if (act==='eval') btn.addEventListener('click', ()=> {
    try {
      let expr = calcDisplay.value.replace(/π/g,'Math.PI').replace(/ℯ/g,'Math.E');
      const map = {'sin':'Math.sin','cos':'Math.cos','tan':'Math.tan','sqrt':'Math.sqrt','ln':'Math.log'};
      Object.keys(map).forEach(k=> expr = expr.replace(new RegExp(`\\b${k}\\s*\\(`,'g'), `${map[k]}(`));
      const res = Function(`"use strict"; return (${expr});`)();
      calcOut.textContent = `= ${res}`;
    } catch(e) { calcOut.textContent = 'Error'; }
  });
  else if (act==='clear') btn.addEventListener('click', ()=>{ calcDisplay.value=''; calcOut.textContent=''; });
  else if (act==='back') btn.addEventListener('click', ()=> calcDisplay.value = calcDisplay.value.slice(0,-1));
});

/**************************
 * 7) TIMER
 **************************/
const timerMinutes = document.getElementById('timerMinutes');
const timerSet     = document.getElementById('timerSet');
const timerFace    = document.getElementById('timerFace');
const timerStart   = document.getElementById('timerStart');
const timerPause   = document.getElementById('timerPause');
const timerReset   = document.getElementById('timerReset');

window.toggleTimerSet = function() {
  const timerSetDiv = document.querySelector('.timer-set');
  const arrow = document.getElementById('toggleArrow');
  
  // Toggle the 'open' class to trigger the CSS transition
  timerSetDiv.classList.toggle('open');
  
  // Change the arrow icon based on whether the menu is open
  if (timerSetDiv.classList.contains('open')) {
    arrow.name = 'arrow-up';
  } else {
    arrow.name = 'arrow-down';
  }
};

let timerSecs = 1500; let timerRunning = false; let timerId = null;
function renderTimer(){ 
  timerFace.textContent = `${Math.floor(timerSecs/60).toString().padStart(2,'0')}:${(timerSecs%60).toString().padStart(2,'0')}`;
}
timerSet.addEventListener('click', ()=>{ timerSecs = (Number(timerMinutes.value)||25)*60; renderTimer(); });
timerStart.addEventListener('click', ()=>{
  if (timerId) clearInterval(timerId);
  timerRunning = true;
  timerId = setInterval(()=>{
    if (timerRunning) { timerSecs = Math.max(0, timerSecs-1); renderTimer(); if(timerSecs===0) { clearInterval(timerId); alert("Time!"); } }
  }, 1000);
});
timerPause.addEventListener('click', ()=> timerRunning = !timerRunning);
timerReset.addEventListener('click', ()=>{ clearInterval(timerId); timerSecs = (Number(timerMinutes.value)||25)*60; renderTimer(); });

/************************
 * 9) TO‑DO LIST (per-day + calendar)
 ************************/
const TODO_STORE_KEY = 'fsh_todos_by_date';
const TODO_VIEW_DATE_KEY = 'fsh_todo_view_date';
const DAILY_STUDY_DATE_KEY = 'fsh_daily_study_date';
const DAILY_STUDY_SECS_KEY = 'fsh_daily_study_secs';
const APP_DAY_KEY = 'fsh_app_day';
const LEGACY_TODO_KEY = 'fsh_todos_v2';

const todoInput = document.getElementById('todoInput');
const todoAdd = document.getElementById('todoAdd');
const todoList = document.getElementById('todoList');
const todoClear = document.getElementById('todoClearDone');
const todoCalendarBtn = document.getElementById('todoCalendarBtn');
const todoCalendarPanel = document.getElementById('todoCalendarPanel');
const todoCalGrid = document.getElementById('todoCalGrid');
const todoCalMonthLabel = document.getElementById('todoCalMonthLabel');
const todoCalPrev = document.getElementById('todoCalPrev');
const todoCalNext = document.getElementById('todoCalNext');
const todoViewingDateEl = document.getElementById('todoViewingDate');

let todoCalYear = new Date().getFullYear();
let todoCalMonth = new Date().getMonth();

function getTodayKey() {
  const d = new Date();
  return dateToKey(d);
}

function dateToKey(dt) {
  const y = dt.getFullYear();
  const m = String(dt.getMonth() + 1).padStart(2, '0');
  const day = String(dt.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

function parseDateKey(key) {
  const [y, m, d] = key.split('-').map(Number);
  return new Date(y, m - 1, d);
}

function formatDisplayDate(key) {
  const dt = parseDateKey(key);
  const today = getTodayKey();
  if (key === today) return 'Today';
  return dt.toLocaleDateString(undefined, { weekday: 'short', month: 'short', day: 'numeric', year: 'numeric' });
}

function loadTodoStore() {
  try {
    return JSON.parse(sessionStorage.getItem(TODO_STORE_KEY) || '{}');
  } catch {
    return {};
  }
}

function saveTodoStore(store) {
  sessionStorage.setItem(TODO_STORE_KEY, JSON.stringify(store));
}

function migrateLegacyTodos() {
  const legacyRaw = sessionStorage.getItem(LEGACY_TODO_KEY);
  if (!legacyRaw) return;
  try {
    const legacy = JSON.parse(legacyRaw);
    if (!Array.isArray(legacy) || !legacy.length) {
      sessionStorage.removeItem(LEGACY_TODO_KEY);
      return;
    }
    const store = loadTodoStore();
    const today = getTodayKey();
    if (!store[today]?.length) {
      store[today] = legacy.map((t) => ({
        text: t.text || '',
        done: Boolean(t.done)
      }));
      saveTodoStore(store);
    }
    sessionStorage.removeItem(LEGACY_TODO_KEY);
  } catch {
    sessionStorage.removeItem(LEGACY_TODO_KEY);
  }
}

function getTodoViewDate() {
  return sessionStorage.getItem(TODO_VIEW_DATE_KEY) || getTodayKey();
}

function setTodoViewDate(dateKey) {
  sessionStorage.setItem(TODO_VIEW_DATE_KEY, dateKey);
  updateTodoViewLabel();
  renderTodos();
  renderTodoCalendar();
}

function getTodosForDate(dateKey) {
  const store = loadTodoStore();
  return Array.isArray(store[dateKey]) ? store[dateKey] : [];
}

function setTodosForDate(dateKey, items) {
  const store = loadTodoStore();
  if (items.length) {
    store[dateKey] = items;
  } else {
    delete store[dateKey];
  }
  saveTodoStore(store);
}

function getDayTodoStatus(dateKey) {
  const items = getTodosForDate(dateKey);
  if (!items.length) return 'none';
  const today = getTodayKey();
  const allDone = items.every((t) => t.done);
  if (allDone) return 'complete';
  if (dateKey <= today) return 'incomplete';
  return 'future';
}

function ensureDailyRollover() {
  const today = getTodayKey();
  const lastAppDay = sessionStorage.getItem(APP_DAY_KEY);

  if (lastAppDay !== today) {
    sessionStorage.setItem(APP_DAY_KEY, today);
    sessionStorage.setItem(DAILY_STUDY_DATE_KEY, today);
    sessionStorage.setItem(DAILY_STUDY_SECS_KEY, '0');

    const viewDate = getTodoViewDate();
    if (viewDate !== today && viewDate < today) {
      setTodoViewDate(today);
    } else if (!sessionStorage.getItem(TODO_VIEW_DATE_KEY)) {
      sessionStorage.setItem(TODO_VIEW_DATE_KEY, today);
    }
  }

  const studyDate = sessionStorage.getItem(DAILY_STUDY_DATE_KEY);
  if (studyDate !== today) {
    sessionStorage.setItem(DAILY_STUDY_DATE_KEY, today);
    sessionStorage.setItem(DAILY_STUDY_SECS_KEY, '0');
  }
}

function getTodayStudySeconds() {
  ensureDailyRollover();
  return Number(sessionStorage.getItem(DAILY_STUDY_SECS_KEY) || '0');
}

function incrementTodayStudySeconds() {
  ensureDailyRollover();
  const secs = getTodayStudySeconds() + 1;
  sessionStorage.setItem(DAILY_STUDY_SECS_KEY, secs.toString());

  const cumulative = Number(sessionStorage.getItem('fsh_study_time') || '0') + 1;
  sessionStorage.setItem('fsh_study_time', cumulative.toString());
  return secs;
}

function getTodayPendingCount() {
  ensureDailyRollover();
  return getTodosForDate(getTodayKey()).filter((t) => !t.done).length;
}

function updateTodoViewLabel() {
  if (!todoViewingDateEl) return;
  const viewDate = getTodoViewDate();
  const today = getTodayKey();
  if (viewDate === today) {
    todoViewingDateEl.textContent = 'Showing tasks for today';
    if (todoInput) todoInput.placeholder = 'Add a task for today…';
  } else if (viewDate > today) {
    todoViewingDateEl.textContent = `Planning tasks for ${formatDisplayDate(viewDate)}`;
    if (todoInput) todoInput.placeholder = `Add a task for ${formatDisplayDate(viewDate)}…`;
  } else {
    todoViewingDateEl.textContent = `Viewing ${formatDisplayDate(viewDate)}`;
    if (todoInput) todoInput.placeholder = 'Add a task for this day…';
  }
}

function renderTodos() {
  if (!todoList) return;
  ensureDailyRollover();
  updateTodoViewLabel();

  const viewDate = getTodoViewDate();
  const items = getTodosForDate(viewDate);
  todoList.innerHTML = '';

  if (!items.length) {
    const empty = document.createElement('li');
    empty.className = 'todo-empty-msg';
    empty.textContent = viewDate === getTodayKey()
      ? 'No tasks yet — add one above.'
      : 'No tasks for this date.';
    empty.style.color = '#64748b';
    empty.style.fontSize = '0.85rem';
    empty.style.listStyle = 'none';
    todoList.appendChild(empty);
    return;
  }

  items.forEach((t, i) => {
    const li = document.createElement('li');
    li.style.display = 'flex';
    li.style.alignItems = 'center';
    li.style.justifyContent = 'space-between';
    li.style.marginBottom = '5px';

    const leftGroup = document.createElement('div');
    leftGroup.style.display = 'flex';
    leftGroup.style.alignItems = 'center';

    const cb = document.createElement('input');
    cb.type = 'checkbox';
    cb.checked = t.done;
    cb.style.marginRight = '8px';
    cb.addEventListener('change', () => {
      items[i].done = cb.checked;
      saveAndRender(items, viewDate);
    });

    const span = document.createElement('span');
    span.textContent = t.text;
    if (t.done) {
      span.style.textDecoration = 'line-through';
      span.style.color = '#888';
    }

    leftGroup.append(cb, span);

    const delBtn = document.createElement('button');
    delBtn.innerHTML = 'Delete';
    delBtn.className = 'btn sm ghost';
    delBtn.style.padding = '7.5px 11px';
    delBtn.style.color = 'red';
    delBtn.onclick = () => {
      items.splice(i, 1);
      saveAndRender(items, viewDate);
    };

    li.append(leftGroup, delBtn);
    todoList.appendChild(li);
  });
}

function saveAndRender(array, dateKey = getTodoViewDate()) {
  setTodosForDate(dateKey, array);
  renderTodos();
  renderTodoCalendar();

  const dashSec = document.getElementById('dashboardSection');
  if (dashSec && dashSec.style.display === 'block') {
    renderDashboard();
  }
  if (typeof saveProgressToDatabase === 'function') {
    saveProgressToDatabase();
  }
}

function renderTodoCalendar() {
  if (!todoCalGrid || !todoCalMonthLabel) return;

  todoCalMonthLabel.textContent = new Date(todoCalYear, todoCalMonth, 1)
    .toLocaleDateString(undefined, { month: 'long', year: 'numeric' });

  todoCalGrid.innerHTML = '';
  const first = new Date(todoCalYear, todoCalMonth, 1);
  const startDay = first.getDay();
  const daysInMonth = new Date(todoCalYear, todoCalMonth + 1, 0).getDate();
  const today = getTodayKey();
  const viewDate = getTodoViewDate();

  for (let i = 0; i < startDay; i++) {
    const empty = document.createElement('button');
    empty.type = 'button';
    empty.className = 'todo-cal-day is-empty';
    empty.disabled = true;
    todoCalGrid.appendChild(empty);
  }

  for (let day = 1; day <= daysInMonth; day++) {
    const dt = new Date(todoCalYear, todoCalMonth, day);
    const key = dateToKey(dt);
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'todo-cal-day';
    btn.textContent = String(day);
    btn.setAttribute('aria-label', formatDisplayDate(key));

    const status = getDayTodoStatus(key);
    if (status === 'complete') btn.classList.add('is-complete');
    else if (status === 'incomplete') btn.classList.add('is-incomplete');
    else if (status === 'future') btn.classList.add('is-future');

    if (key === today) btn.classList.add('is-today');
    if (key === viewDate) btn.classList.add('is-selected');

    btn.addEventListener('click', () => {
      setTodoViewDate(key);
      if (todoCalendarPanel) todoCalendarPanel.hidden = true;
    });

    todoCalGrid.appendChild(btn);
  }
}

function bindTodoCalendar() {
  if (todoCalendarBtn && todoCalendarPanel) {
    todoCalendarBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      const open = todoCalendarPanel.hidden;
      todoCalendarPanel.hidden = !open;
      if (!open) renderTodoCalendar();
    });
  }

  document.addEventListener('click', (e) => {
    if (!todoCalendarPanel || todoCalendarPanel.hidden) return;
    if (e.target === todoCalendarBtn || todoCalendarBtn?.contains(e.target)) return;
    if (todoCalendarPanel.contains(e.target)) return;
    todoCalendarPanel.hidden = true;
  });

  todoCalPrev?.addEventListener('click', () => {
    todoCalMonth -= 1;
    if (todoCalMonth < 0) {
      todoCalMonth = 11;
      todoCalYear -= 1;
    }
    renderTodoCalendar();
  });

  todoCalNext?.addEventListener('click', () => {
    todoCalMonth += 1;
    if (todoCalMonth > 11) {
      todoCalMonth = 0;
      todoCalYear += 1;
    }
    renderTodoCalendar();
  });
}

migrateLegacyTodos();
ensureDailyRollover();
if (!sessionStorage.getItem(TODO_VIEW_DATE_KEY)) {
  sessionStorage.setItem(TODO_VIEW_DATE_KEY, getTodayKey());
}
bindTodoCalendar();

todoAdd?.addEventListener('click', () => {
  const val = todoInput?.value.trim();
  if (!val) return;
  const viewDate = getTodoViewDate();
  const items = getTodosForDate(viewDate);
  items.push({ text: val, done: false });
  if (todoInput) todoInput.value = '';
  saveAndRender(items, viewDate);
});

todoClear?.addEventListener('click', () => {
  const viewDate = getTodoViewDate();
  const items = getTodosForDate(viewDate).filter((t) => !t.done);
  saveAndRender(items, viewDate);
});

renderTodos();
renderTodoCalendar();

/************************************
 * 10) TOOL PANE TOGGLE
 ************************************/
document.querySelectorAll('.pill').forEach(p=>{
  p.addEventListener('click', ()=>{
    document.querySelectorAll('.tool-pane').forEach(pn=>pn.style.display='none');
    document.getElementById(p.dataset.pane).style.display='block';
  });
});

/***********************
 * STUDY ASSISTANT CHAT
 ***********************/
let currentChatSessionId = null;
const chatWindow = document.getElementById("chatWindow");
const chatMessage = document.getElementById("chatMessage");
const chatSend = document.getElementById("chatSend");

// Populate initial greeting on load or New Chat
function startNewChat() {
  currentChatSessionId = null;
  chatWindow.innerHTML = `
    <div class="bot-msg">
      <strong>Chat:</strong>
      <div class="chat-reply-content">
        <p>Hello! I am your AI Study Assistant. Ask me anything to help you with your studies!</p>
      </div>
    </div>
  `;
}

// Call startNewChat on load
startNewChat();

async function loadChatSessions() {
  const historyList = document.getElementById("historyList");
  if (!historyList) return;

  historyList.innerHTML = `<div style="text-align: center; color: var(--muted); padding: 20px; font-size: 13px;">Loading history...</div>`;

  try {
    const userStr = sessionStorage.getItem('fsh_user');
    if (!userStr) return;
    const userObj = JSON.parse(userStr);

    const res = await fetch(`http://localhost:3001/api/chat/sessions?email=${encodeURIComponent(userObj.email)}`);
    if (!res.ok) throw new Error("Failed to fetch sessions");
    const sessions = await res.json();

    historyList.innerHTML = "";
    if (sessions.length === 0) {
      historyList.innerHTML = `<div style="text-align: center; color: var(--muted); padding: 20px; font-size: 13px;">No chat history yet.</div>`;
      return;
    }

    sessions.forEach(session => {
      const item = document.createElement("div");
      item.className = "history-item";
      if (session._id === currentChatSessionId) {
        item.classList.add("active");
      }

      const date = new Date(session.updatedAt).toLocaleString(undefined, {
        month: 'short',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
      });

      item.innerHTML = `
        <div class="history-item-details" data-id="${session._id}">
          <div class="history-item-title">${session.title || "Untitled Chat"}</div>
          <div class="history-item-date">${date}</div>
        </div>
        <button class="btn-delete-history" data-id="${session._id}" title="Delete Chat">
          <ion-icon name="trash-outline"></ion-icon>
        </button>
      `;

      // Click to load chat session
      item.querySelector(".history-item-details").addEventListener("click", () => {
        loadChatSessionDetails(session._id);
      });

      // Click to delete chat session
      item.querySelector(".btn-delete-history").addEventListener("click", (e) => {
        e.stopPropagation();
        deleteChatSession(session._id);
      });

      historyList.appendChild(item);
    });
  } catch (err) {
    historyList.innerHTML = `<div style="text-align: center; color: red; padding: 20px; font-size: 13px;">Error loading history.</div>`;
  }
}

async function loadChatSessionDetails(sessionId) {
  try {
    const userStr = sessionStorage.getItem('fsh_user');
    if (!userStr) return;
    const userObj = JSON.parse(userStr);

    const res = await fetch(`http://localhost:3001/api/chat/sessions/${sessionId}?email=${encodeURIComponent(userObj.email)}`);
    if (!res.ok) throw new Error("Failed to load session details");
    const session = await res.json();

    currentChatSessionId = sessionId;
    chatWindow.innerHTML = "";

    session.messages.forEach(msg => {
      const div = document.createElement("div");
      if (msg.sender === "user") {
        div.className = "user-msg";
        div.innerHTML = `<strong>You:</strong> ${msg.text}`;
      } else {
        div.className = "bot-msg";
        div.innerHTML = `<strong>Chat:</strong><div class="chat-reply-content">${formatMarkdown(msg.text)}</div>`;
      }
      chatWindow.appendChild(div);
    });

    chatWindow.scrollTop = chatWindow.scrollHeight;
    document.getElementById("chatHistoryPanel").style.display = "none";
  } catch (err) {
    alert("Error loading chat history details");
  }
}

async function deleteChatSession(sessionId) {
  if (!confirm("Are you sure you want to delete this chat session?")) return;

  try {
    const userStr = sessionStorage.getItem('fsh_user');
    if (!userStr) return;
    const userObj = JSON.parse(userStr);

    const res = await fetch(`http://localhost:3001/api/chat/sessions/${sessionId}?email=${encodeURIComponent(userObj.email)}`, {
      method: "DELETE"
    });

    if (res.ok) {
      if (currentChatSessionId === sessionId) {
        startNewChat();
      }
      loadChatSessions();
    } else {
      alert("Failed to delete chat session");
    }
  } catch (err) {
    console.error("Delete session error:", err);
  }
}

/**
 * Parses simple Markdown string into beautifully formatted HTML structures.
 */
function formatMarkdown(text) {
  if (!text) return "";

  // 1. Escape HTML to prevent XSS issues
  let html = text
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");

  // 2. Pre-process code blocks so they are not affected by line parsing
  const codeBlocks = [];
  html = html.replace(/```([\s\S]+?)```/g, (match, code) => {
    const placeholder = `__CODE_BLOCK_PLACEHOLDER_${codeBlocks.length}__`;
    codeBlocks.push(code.trim());
    return placeholder;
  });

  // 3. Split by lines for structural block parsing
  const lines = html.split('\n');
  const result = [];
  let currentList = null; // 'ul', 'ol', or null

  function closeList() {
    if (currentList === 'ul') {
      result.push('</ul>');
    } else if (currentList === 'ol') {
      result.push('</ol>');
    }
    currentList = null;
  }

  lines.forEach(line => {
    const trimmed = line.trim();

    // Empty lines
    if (trimmed === "") {
      closeList();
      return;
    }

    // Code block placeholder
    if (trimmed.startsWith('__CODE_BLOCK_PLACEHOLDER_')) {
      closeList();
      const match = trimmed.match(/__CODE_BLOCK_PLACEHOLDER_(\d+)__/);
      if (match) {
        const index = parseInt(match[1], 10);
        result.push(`<pre class="chat-code-block"><code>${codeBlocks[index]}</code></pre>`);
      }
      return;
    }

    // Headers
    if (trimmed.startsWith('### ')) {
      closeList();
      result.push(`<h4>${trimmed.substring(4)}</h4>`);
      return;
    }
    if (trimmed.startsWith('## ')) {
      closeList();
      result.push(`<h3>${trimmed.substring(3)}</h3>`);
      return;
    }
    if (trimmed.startsWith('# ')) {
      closeList();
      result.push(`<h2>${trimmed.substring(2)}</h2>`);
      return;
    }

    // Blockquotes
    if (trimmed.startsWith('&gt; ') || trimmed.startsWith('> ')) {
      closeList();
      const content = trimmed.startsWith('&gt; ') ? trimmed.substring(5) : trimmed.substring(2);
      result.push(`<blockquote class="chat-blockquote">${content}</blockquote>`);
      return;
    }

    // Unordered lists (bullet points)
    const ulMatch = line.match(/^(\s*)([\*\-•])\s+(.*)$/);
    if (ulMatch) {
      if (currentList !== 'ul') {
        closeList();
        result.push('<ul class="chat-list">');
        currentList = 'ul';
      }
      result.push(`<li>${ulMatch[3]}</li>`);
      return;
    }

    // Numbered lists
    const olMatch = line.match(/^(\s*)(\d+)\.\s+(.*)$/);
    if (olMatch) {
      if (currentList !== 'ol') {
        closeList();
        result.push('<ol class="chat-numbered-list">');
        currentList = 'ol';
      }
      result.push(`<li>${olMatch[3]}</li>`);
      return;
    }

    // Plain text paragraph
    closeList();
    result.push(`<p>${line}</p>`);
  });

  closeList();

  // Re-assemble back into HTML
  let parsedHtml = result.join('\n');

  // 4. Post-process inline formatting (bold, italic, inline code)
  // Inline code: `code`
  parsedHtml = parsedHtml.replace(/`([^`]+)`/g, '<code class="chat-inline-code">$1</code>');

  // Bold: **text**
  parsedHtml = parsedHtml.replace(/\*\*([\s\S]+?)\*\*/g, '<strong>$1</strong>');

  // Italic: *text* or _text_
  parsedHtml = parsedHtml.replace(/\*([\s\S]+?)\*/g, '<em>$1</em>');
  parsedHtml = parsedHtml.replace(/_([\s\S]+?)_/g, '<em>$1</em>');

  return parsedHtml;
}

// Function to handle sending the message
async function handleSendMessage() {
  const msg = chatMessage.value.trim();
  
  // 1. Validation: Don't send empty messages
  if (!msg) return;

  // 2. Display User Message in the window
  const userDiv = document.createElement("div");
  userDiv.className = "user-msg"; 
  userDiv.innerHTML = `<strong>You:</strong> ${msg}`;
  chatWindow.appendChild(userDiv);

  // Clear input and scroll to bottom
  chatMessage.value = "";
  chatWindow.scrollTop = chatWindow.scrollHeight;

  try {
    const userStr = sessionStorage.getItem('fsh_user');
    const userObj = userStr ? JSON.parse(userStr) : null;
    const email = userObj ? userObj.email : null;

    // 3. Send request to your local server
    const res = await fetch("http://localhost:3001/chat", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ 
        message: msg,
        email: email,
        sessionId: currentChatSessionId
      }),
    });

    const data = await res.json();

    // 4. Display Bot Response
    const botDiv = document.createElement("div");
    botDiv.className = "bot-msg";
    
    if (res.ok && data.reply) {
      botDiv.innerHTML = `<strong>Chat:</strong><div class="chat-reply-content">${formatMarkdown(data.reply)}</div>`;
      if (data.sessionId) {
        currentChatSessionId = data.sessionId;
      }
    } else {
      botDiv.innerHTML = `<strong>Bot:</strong> ${data.error || "I'm having trouble connecting to the brain."}`;
    }

    chatWindow.appendChild(botDiv);
  } catch (e) {
    // Handle connection errors (e.g., server not running)
    const errorDiv = document.createElement("div");
    errorDiv.style.cssText = "color: red; padding: 10px; font-style: italic; font-size: 13px;";
    errorDiv.innerHTML = `System: Connection to local server failed. Make sure your backend is running on port 3001.`;
    chatWindow.appendChild(errorDiv);
  }

  // Final scroll to show latest message
  chatWindow.scrollTop = chatWindow.scrollHeight;
}

// Event Listener for the 'Send' button
chatSend.addEventListener("click", handleSendMessage);

// Event Listener for the 'Enter' key
chatMessage.addEventListener("keypress", (e) => {
  if (e.key === "Enter") {
    handleSendMessage();
  }
});

// Event Listeners for the Chat Actions & History Panel
document.getElementById("toggleHistoryBtn").addEventListener("click", () => {
  const panel = document.getElementById("chatHistoryPanel");
  if (panel.style.display === "none") {
    panel.style.display = "flex";
    loadChatSessions();
  } else {
    panel.style.display = "none";
  }
});

document.getElementById("closeHistoryBtn").addEventListener("click", () => {
  document.getElementById("chatHistoryPanel").style.display = "none";
});

document.getElementById("newChatBtn").addEventListener("click", () => {
  startNewChat();
  document.getElementById("chatHistoryPanel").style.display = "none";
});

const menuToggle = document.getElementById('menuToggle');
const menuPanel = document.getElementById('menuPanel');

if (menuToggle && menuPanel) {
  menuToggle.addEventListener('click', () => {
    menuPanel.classList.toggle('open');
  });

  window.addEventListener('click', (event) => {
    if (!menuPanel.contains(event.target) && event.target !== menuToggle) {
      menuPanel.classList.remove('open');
    }
  });
}

/***********************
 * 11) AUTH & DYNAMIC PROFILE/DASHBOARD
 ***********************/

// Auth check
const userStr = sessionStorage.getItem('fsh_user');
if (!userStr) {
  window.location.href = 'login.html';
}

const user = JSON.parse(userStr || '{}');

// Initialize Sidebar User Card
const profileAvatar = document.getElementById('profileAvatar');
const profileName = document.getElementById('profileName');
const profileEmail = document.getElementById('profileEmail');

if (user.name) {
  profileName.textContent = user.name;
  const parts = user.name.split(' ');
  const initials = parts.map(p => p[0]).join('').substring(0, 2).toUpperCase();
  profileAvatar.textContent = initials;
} else {
  profileName.textContent = 'Student';
  profileAvatar.textContent = 'ST';
}

if (user.email) {
  profileEmail.textContent = user.email;
}

if (user.picture && profileAvatar) {
  profileAvatar.innerHTML = `<img src="${user.picture}" style="width: 100%; height: 100%; border-radius: 50%; object-fit: cover;" alt="avatar"/>`;
}

// Synchronization guard flag
let isProgressSynced = false;

// Track study time active on platform
let studyTimeSaveCounter = 0;
setInterval(() => {
  const seconds = incrementTodayStudySeconds();

  const dashSec = document.getElementById('dashboardSection');
  if (dashSec && dashSec.style.display === 'block') {
    const timeEl = document.getElementById('dashTimeStudied');
    if (timeEl) {
      timeEl.textContent = `${Math.floor(seconds / 60)} mins`;
    }
    const pendingEl = document.getElementById('dashPendingTasks');
    if (pendingEl) {
      pendingEl.textContent = getTodayPendingCount();
    }
  }

  studyTimeSaveCounter++;
  if (studyTimeSaveCounter >= 30) {
    studyTimeSaveCounter = 0;
    saveProgressToDatabase();
  }
}, 1000);

setInterval(() => {
  const before = sessionStorage.getItem(DAILY_STUDY_DATE_KEY);
  ensureDailyRollover();
  const after = sessionStorage.getItem(DAILY_STUDY_DATE_KEY);
  if (before !== after) {
    renderTodos();
    renderTodoCalendar();
    const dashSec = document.getElementById('dashboardSection');
    if (dashSec && dashSec.style.display === 'block') {
      renderDashboard();
    }
  }
}, 60000);

window.addEventListener('beforeunload', () => {
  saveProgressToDatabase();
});

async function saveProgressToDatabase() {
  if (!isProgressSynced) return; // Prevent overwriting DB with default zero progress before sync completes

  const userStr = sessionStorage.getItem('fsh_user');
  if (!userStr) return;
  const userObj = JSON.parse(userStr);
  if (!userObj.email) return;

  try {
    const subjectProgress = JSON.parse(sessionStorage.getItem(PROG_KEY) || '{}');
    const timeStudied = Number(sessionStorage.getItem('fsh_study_time') || '0');
    const pendingTasksCount = getTodayPendingCount();
    const dictionaryHistory = JSON.parse(sessionStorage.getItem('fsh_dict_history') || '[]');

    // Calculate overall progress percent
    const subjects = Object.keys(CURRICULUM);
    let totalPercent = 0;
    subjects.forEach(sub => {
      totalPercent += getSubjectProgressPercent(sub);
    });
    const overallProgress = Math.round(totalPercent / subjects.length);

    await fetch('/api/progress', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        email: userObj.email,
        subjectProgress,
        timeStudied,
        pendingTasksCount,
        overallProgress,
        dictionaryHistory,
        studyStreak: Number(sessionStorage.getItem('fsh_streak_count') || '0'),
        lastStudyDate: sessionStorage.getItem('fsh_last_study_date') || ''
      })
    });
  } catch (e) {
    console.error("Failed to save progress to DB:", e);
  }
}

async function syncProgressFromDatabase() {
  const userStr = sessionStorage.getItem('fsh_user');
  if (!userStr) {
    isProgressSynced = true;
    return;
  }
  const userObj = JSON.parse(userStr);
  if (!userObj.email) {
    isProgressSynced = true;
    return;
  }

  try {
    const res = await fetch(`/api/progress?email=${encodeURIComponent(userObj.email)}`);
    if (res.ok) {
      const data = await res.json();
      if (data) {
        // Only override if database has some data
        if (data.overallProgress > 0 || data.timeStudied > 0 || Object.keys(data.subjectProgress || {}).length > 0 || (data.dictionaryHistory && data.dictionaryHistory.length > 0)) {
          if (data.subjectProgress) {
            sessionStorage.setItem(PROG_KEY, JSON.stringify(data.subjectProgress));
          }
          if (data.timeStudied !== undefined) {
            sessionStorage.setItem('fsh_study_time', data.timeStudied.toString());
          }
          if (data.dictionaryHistory) {
            sessionStorage.setItem('fsh_dict_history', JSON.stringify(data.dictionaryHistory));
          }
          if (data.studyStreak !== undefined) {
            sessionStorage.setItem('fsh_streak_count', data.studyStreak.toString());
          }
          if (data.lastStudyDate) {
            sessionStorage.setItem('fsh_last_study_date', data.lastStudyDate);
          }
          
          // Re-render
          if (document.getElementById('dashboardSection').style.display === 'block') {
            renderDashboard();
          } else {
            renderSubjectProgress();
          }
        }
      }
    }
  } catch (e) {
    console.error("Failed to sync progress from DB:", e);
  } finally {
    isProgressSynced = true;
  }
}

// Study Streak Calculation
function updateStudyStreak() {
  const today = new Date().toISOString().split('T')[0];
  const lastDate = sessionStorage.getItem('fsh_last_study_date');
  let streak = Number(sessionStorage.getItem('fsh_streak_count') || '0');

  if (!lastDate) {
    sessionStorage.setItem('fsh_last_study_date', today);
    sessionStorage.setItem('fsh_streak_count', '1');
  } else {
    const diffTime = Math.abs(new Date(today) - new Date(lastDate));
    const diffDays = Math.floor(diffTime / (1000 * 60 * 60 * 24));

    if (diffDays === 1) {
      // Studied on consecutive day
      streak += 1;
      sessionStorage.setItem('fsh_last_study_date', today);
      sessionStorage.setItem('fsh_streak_count', streak.toString());
    } else if (diffDays > 1) {
      // Streak broken
      sessionStorage.setItem('fsh_last_study_date', today);
      sessionStorage.setItem('fsh_streak_count', '1');
    }
    // If diffDays is 0, same day, do not change streak count
  }
}
updateStudyStreak();

// Dashboard Rendering Functions
function renderDashboard() {
  ensureDailyRollover();

  const welcomeName = document.getElementById('dashWelcomeName');
  if (welcomeName) {
    welcomeName.textContent = user.name || 'Student';
  }

  const quotes = [
    '"The secret of getting ahead is getting started." — Mark Twain',
    '"It always seems impossible until it\'s done." — Nelson Mandela',
    '"Quality is not an act, it is a habit." — Aristotle',
    '"Our greatest weakness lies in giving up." — Thomas A. Edison',
    '"Focus on being productive instead of busy." — Tim Ferriss',
    '"You don\'t have to be great to start, but you have to start to be great." — Zig Ziglar'
  ];
  const quoteEl = document.getElementById('dashMotivationalQuote');
  if (quoteEl && !quoteEl.dataset.initialized) {
    const idx = Math.floor(Math.random() * quotes.length);
    quoteEl.textContent = quotes[idx];
    quoteEl.dataset.initialized = 'true';
  }

  const streak = Number(sessionStorage.getItem('fsh_streak_count') || '1');
  const streakEl = document.getElementById('dashStreakVal');
  if (streakEl) {
    streakEl.textContent = streak;
  }

  const seconds = getTodayStudySeconds();
  const timeEl = document.getElementById('dashTimeStudied');
  if (timeEl) {
    timeEl.textContent = `${Math.floor(seconds / 60)} mins`;
  }

  const pendingCount = getTodayPendingCount();
  const pendingEl = document.getElementById('dashPendingTasks');
  if (pendingEl) {
    pendingEl.textContent = pendingCount;
  }

  const subjects = Object.keys(CURRICULUM);
  let totalPercent = 0;
  subjects.forEach(sub => {
    totalPercent += getSubjectProgressPercent(sub);
  });
  const overallPercent = subjects.length
    ? Math.round(totalPercent / subjects.length)
    : 0;
  const overallEl = document.getElementById('dashOverallProgress');
  if (overallEl) {
    overallEl.textContent = `${overallPercent}%`;
  }

  const grid = document.getElementById('dashSubjectsGrid');
  if (grid) {
    grid.innerHTML = '';
    const subjectIcons = {
      Chemistry: { icon: '🧪', color: '#e0f2fe' },
      Biology: { icon: '🧬', color: '#dcfce7' },
      Physics: { icon: '⚛️', color: '#f3e8ff' },
      Maths: { icon: '📐', color: '#fef9c3' },
      English: { icon: '📚', color: '#ffe4e6' }
    };

    subjects.forEach(sub => {
      const pct = getSubjectProgressPercent(sub);
      const details = subjectIcons[sub] || { icon: '📘', color: '#f1f5f9' };

      const card = document.createElement('div');
      card.className = 'subject-card';
      card.innerHTML = `
        <div class="subject-card-header">
          <div class="subject-card-icon" style="background: ${details.color};">${details.icon}</div>
          <span class="subject-card-title">${sub}</span>
        </div>
        <div class="subject-card-progress">
          <div class="subject-card-progress-header">
            <span>Progress</span>
            <span>${pct}%</span>
          </div>
          <div class="subject-card-bar-bg">
            <div class="subject-card-bar-fill" style="width: ${pct}%; background: var(--blue);"></div>
          </div>
        </div>
        <button class="subject-card-btn">Resume Study</button>
      `;

      card.querySelector('.subject-card-btn').addEventListener('click', () => {
        loadSubject(sub);
      });

      grid.appendChild(card);
    });
  }
}

function showDashboard() {
  document.getElementById('lesson').style.display = 'none';
  document.getElementById('quizSection').style.display = 'none';
  document.getElementById('subjectProgressTracker').style.display = 'none';

  const dashSec = document.getElementById('dashboardSection');
  if (dashSec) dashSec.style.display = 'block';

  const dashLink = document.getElementById('dashboardLink');
  if (dashLink) dashLink.classList.add('active');
  
  document.querySelectorAll('.subjects .tab').forEach(t => t.classList.remove('active'));

  sessionStorage.removeItem(STATE_KEY);
  renderDashboard();
}

// Profile Modal Actions
function showProfileModal() {
  const modal = document.getElementById('profileModal');
  const modalAvatar = document.getElementById('modalProfileAvatar');
  const modalName = document.getElementById('modalProfileName');
  const modalEmail = document.getElementById('modalProfileEmail');

  if (user.name) {
    modalName.textContent = user.name;
    const parts = user.name.split(' ');
    const initials = parts.map(p => p[0]).join('').substring(0, 2).toUpperCase();
    modalAvatar.textContent = initials;
  } else {
    modalName.textContent = 'Student';
    modalAvatar.textContent = 'ST';
  }

  if (user.picture) {
    modalAvatar.innerHTML = `<img src="${user.picture}" style="width: 100%; height: 100%; border-radius: 50%; object-fit: cover;" alt="avatar"/>`;
  }

  modalEmail.textContent = user.email || '';

  modal.style.display = 'flex';
  setTimeout(() => {
    modal.classList.add('open');
  }, 10);
}

function closeProfileModal() {
  const modal = document.getElementById('profileModal');
  modal.classList.remove('open');
  setTimeout(() => {
    modal.style.display = 'none';
  }, 300);
}

// Event Bindings
document.getElementById('dashboardLink').addEventListener('click', (e) => {
  e.preventDefault();
  showDashboard();
});

document.getElementById('userCardBtn').addEventListener('click', (e) => {
  e.stopPropagation();
  showProfileModal();
});

document.getElementById('closeProfileModal').addEventListener('click', closeProfileModal);

document.getElementById('profileModal').addEventListener('click', (e) => {
  if (e.target === document.getElementById('profileModal')) {
    closeProfileModal();
  }
});

document.getElementById('logoutBtn').addEventListener('click', () => {
  // Clear everything from sessionStorage on logout
  sessionStorage.clear();
  window.location.href = 'login.html';
});

// Restore last session or show dashboard by default
function restoreLastState() {
  const saved = sessionStorage.getItem(STATE_KEY);
  if (saved) {
    const state = JSON.parse(saved);
    current.subject = state.subject;
    current.unitIndex = state.unitIndex;
    current.lessonIndex = state.lessonIndex;
    
    loadSubject(current.subject); 
    current.unitIndex = state.unitIndex;
    current.lessonIndex = state.lessonIndex;
    renderLesson();
  } else {
    showDashboard();
  }
}

/***********************
 * 12) INIT
 ***********************/
async function syncUserRole() {
  const userStr = sessionStorage.getItem('fsh_user');
  if (!userStr) return;
  try {
    const user = JSON.parse(userStr);
    if (!user.email) return;
    const res = await fetch(`/api/me?email=${encodeURIComponent(user.email)}`);
    if (!res.ok) return;
    const data = await res.json();
    user.role = data.role;
    user.canAccessAdmin = data.canAccessAdmin;
    user.assignedSubjects = data.assignedSubjects || [];
    sessionStorage.setItem('fsh_user', JSON.stringify(user));
  } catch (e) {
    console.warn('Could not sync user role', e);
  }
}

async function initApp() {
  try {
    await loadCurriculum();
    if (!Object.keys(CURRICULUM).length) {
      throw new Error('Curriculum is empty');
    }
    buildSubjectTabs();
    await syncUserRole();
    await syncProgressFromDatabase();
    restoreLastState();
  } catch (err) {
    console.error(err);
    const lessonText = document.getElementById('lessonText');
    if (lessonText) {
      lessonText.textContent = 'Could not load learning materials. Make sure the server and MongoDB are running, then refresh.';
    }
  }
}

initApp();