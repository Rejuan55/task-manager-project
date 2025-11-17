// Premium Task Manager JS
const $ = s => document.querySelector(s);
const taskInput = $('#taskInput');
const addBtn = $('#addBtn');
const taskList = $('#taskList');
const searchEl = $('#search');
const prioritySelect = $('#prioritySelect');
const themeToggle = $('#themeToggle');
const fab = $('#fab');
const tabs = document.querySelectorAll('.tab');

let tasks = JSON.parse(localStorage.getItem('tasks_v2')) || [];
let currentFilter = 'all';

const save = ()=> localStorage.setItem('tasks_v2', JSON.stringify(tasks));
const uid = ()=> Date.now().toString(36) + Math.random().toString(36).slice(2,6);

function createTaskElement(task){
  const li = document.createElement('li');
  li.className = 'task-item enter';
  li.dataset.id = task.id;

  if(task.completed) li.classList.add('completed');

  li.innerHTML = `
    <div class="checkbox" title="Toggle complete">${task.completed? '✓':''}</div>
    <div class="title">
      <h4>${escapeHtml(task.name)}</h4>
      <div class="meta">
        <div class="badge ${task.priority}">${capitalize(task.priority)}</div>
      </div>
    </div>
    <div class="icon-actions">
      <button class="action-btn edit">✏️</button>
      <button class="action-btn star">${task.important? '★':'☆'}</button>
      <button class="action-btn del">🗑️</button>
    </div>
  `;

  li.querySelector('.checkbox').addEventListener('click', ()=> toggleComplete(task.id));
  li.querySelector('.edit').addEventListener('click', ()=> editTask(task.id));
  li.querySelector('.del').addEventListener('click', ()=> removeTask(task.id));
  li.querySelector('.star').addEventListener('click', ()=> toggleImportant(task.id));

  // entrance animation
  requestAnimationFrame(()=>{ li.classList.add('show'); li.classList.remove('enter') });
  return li;
}

function render(){
  taskList.innerHTML = '';
  const q = (searchEl.value||'').trim().toLowerCase();

  let filtered = tasks.filter(t => {
    if(currentFilter === 'active') return !t.completed;
    if(currentFilter === 'completed') return t.completed;
    if(currentFilter === 'important') return t.important;
    return true;
  });

  if(q) filtered = filtered.filter(t => t.name.toLowerCase().includes(q));

  filtered.forEach(t => taskList.appendChild(createTaskElement(t)));
}

function addTask(){
  const name = taskInput.value.trim();
  const priority = prioritySelect.value;
  if(!name) return flash('Please enter a task');
  tasks.unshift({ id: uid(), name, priority, completed:false, important:false });
  save(); taskInput.value=''; render();
}

function removeTask(id){
  tasks = tasks.filter(t=>t.id!==id); save(); render();
}

function editTask(id){
  const t = tasks.find(x=>x.id===id);
  if(!t) return;
  const newName = prompt('Edit task', t.name);
  if(newName === null) return;
  t.name = newName.trim() || t.name; save(); render();
}

function toggleComplete(id){
  const t = tasks.find(x=>x.id===id); if(!t) return; t.completed = !t.completed; save(); render();
}

function toggleImportant(id){
  const t = tasks.find(x=>x.id===id); if(!t) return; t.important = !t.important; save(); render();
}

function flash(msg){
  // simple temporary toast
  alert(msg);
}

function escapeHtml(str){ return String(str).replace(/[&<>\"]/g, s => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'})[s] || s ); }
function capitalize(s){ return s[0].toUpperCase()+s.slice(1) }

// theme
function setTheme(t){ if(t==='dark') document.documentElement.setAttribute('data-theme','dark'); else document.documentElement.removeAttribute('data-theme'); localStorage.setItem('tm_theme', t); }

themeToggle.addEventListener('click', ()=>{ const cur = localStorage.getItem('tm_theme')||'light'; setTheme(cur==='dark'?'light':'dark'); });

// fab
fab.addEventListener('click', ()=>{ taskInput.focus(); window.scrollTo({top:0,behavior:'smooth'}) });

// events
addBtn.addEventListener('click', addTask);
taskInput.addEventListener('keydown', (e)=>{ if(e.key==='Enter') addTask(); });
searchEl.addEventListener('input', render);
tabs.forEach(tab=> tab.addEventListener('click', ()=>{ tabs.forEach(t=>t.classList.remove('active')); tab.classList.add('active'); currentFilter = tab.dataset.filter; render(); }));

// initial theme
(function(){ const t = localStorage.getItem('tm_theme') || (window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'); setTheme(t); })();

render();
