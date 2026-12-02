const MONTHS = [
  'Январь', 'Февраль', 'Март', 'Апрель', 'Май', 'Июнь',
  'Июль', 'Август', 'Сентябрь', 'Октябрь', 'Ноябрь', 'Декабрь'
];

const STORAGE_KEY = 'daylik_tasks_v1';

const monthSelect = document.getElementById('month-select');
const yearSelect = document.getElementById('year-select');
const prevMonthBtn = document.getElementById('prev-month');
const nextMonthBtn = document.getElementById('next-month');
const calendarGrid = document.getElementById('calendar-grid');

const modalOverlay = document.getElementById('modal-overlay');
const modalDateTitle = document.getElementById('modal-date-title');
const taskInput = document.getElementById('task-input');
const taskDoneCheckbox = document.getElementById('task-done');
const saveTaskBtn = document.getElementById('save-task');
const deleteTaskBtn = document.getElementById('delete-task');
const closeModalBtn = document.getElementById('close-modal');

const today = new Date();
let currentMonth = today.getMonth();
let currentYear = today.getFullYear();
let selectedDateKey = null;

function loadTasks() {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY)) || {};
  } catch {
    return {};
  }
}

function saveTasks(tasks) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
}

function formatDateKey(year, month, day) {
  const m = String(month + 1).padStart(2, '0');
  const d = String(day).padStart(2, '0');
  return `${year}-${m}-${d}`;
}

function initSelectors() {
  MONTHS.forEach((name, idx) => {
    const option = document.createElement('option');
    option.value = idx;
    option.textContent = name;
    monthSelect.appendChild(option);
  });

  for (let y = currentYear - 5; y <= currentYear + 5; y++) {
    const option = document.createElement('option');
    option.value = y;
    option.textContent = y;
    yearSelect.appendChild(option);
  }
}

function renderCalendar() {
  monthSelect.value = currentMonth;
  yearSelect.value = currentYear;
  calendarGrid.innerHTML = '';

  const tasks = loadTasks();
  const firstDayOfMonth = new Date(currentYear, currentMonth, 1).getDay();
  // Сдвиг для недели с понедельника (0 -> 6, 1 -> 0, ...)
  const startOffset = (firstDayOfMonth + 6) % 7;
  const daysInMonth = new Date(currentYear, currentMonth + 1, 0).getDate();

  for (let i = 0; i < startOffset; i++) {
    const emptyCell = document.createElement('div');
    emptyCell.className = 'day-cell empty';
    calendarGrid.appendChild(emptyCell);
  }

  for (let day = 1; day <= daysInMonth; day++) {
    const cell = document.createElement('div');
    cell.className = 'day-cell';

    const dateKey = formatDateKey(currentYear, currentMonth, day);
    const taskData = tasks[dateKey];

    const isToday =
      day === today.getDate() &&
      currentMonth === today.getMonth() &&
      currentYear === today.getFullYear();

    if (isToday) cell.classList.add('today');

    const header = document.createElement('div');
    header.className = 'day-header';

    const numSpan = document.createElement('span');
    numSpan.className = 'day-number';
    numSpan.textContent = day;
    header.appendChild(numSpan);

    if (taskData && taskData.text.trim()) {
      cell.classList.add('has-task');

      if (taskData.done) {
        cell.classList.add('is-done');
        const check = document.createElement('span');
        check.className = 'check-badge';
        check.textContent = '✓';
        header.appendChild(check);
      }

      const preview = document.createElement('div');
      preview.className = 'task-preview';
      preview.textContent = taskData.text;
      cell.appendChild(header);
      cell.appendChild(preview);
    } else {
      cell.appendChild(header);
    }

    cell.addEventListener('click', () => openModal(dateKey, day));
    calendarGrid.appendChild(cell);
  }
}

function openModal(dateKey, day) {
  selectedDateKey = dateKey;
  const tasks = loadTasks();
  const existing = tasks[dateKey];

  modalDateTitle.textContent = `${day} ${MONTHS[currentMonth]} ${currentYear}`;
  taskInput.value = existing ? existing.text : '';
  taskDoneCheckbox.checked = existing ? Boolean(existing.done) : false;
  deleteTaskBtn.style.visibility = existing ? 'visible' : 'hidden';

  modalOverlay.classList.remove('hidden');
  taskInput.focus();
}

function closeModal() {
  modalOverlay.classList.add('hidden');
  selectedDateKey = null;
}

saveTaskBtn.addEventListener('click', () => {
  if (!selectedDateKey) return;
  const text = taskInput.value.trim();
  const tasks = loadTasks();

  if (text) {
    tasks[selectedDateKey] = {
      text,
      done: taskDoneCheckbox.checked
    };
  } else {
    delete tasks[selectedDateKey];
  }

  saveTasks(tasks);
  closeModal();
  renderCalendar();
});

deleteTaskBtn.addEventListener('click', () => {
  if (!selectedDateKey) return;
  const tasks = loadTasks();
  delete tasks[selectedDateKey];
  saveTasks(tasks);
  closeModal();
  renderCalendar();
});

closeModalBtn.addEventListener('click', closeModal);
modalOverlay.addEventListener('click', (e) => {
  if (e.target === modalOverlay) closeModal();
});

monthSelect.addEventListener('change', () => {
  currentMonth = Number(monthSelect.value);
  renderCalendar();
});

yearSelect.addEventListener('change', () => {
  currentYear = Number(yearSelect.value);
  renderCalendar();
});

prevMonthBtn.addEventListener('click', () => {
  currentMonth--;
  if (currentMonth < 0) {
    currentMonth = 11;
    currentYear--;
  }
  renderCalendar();
});

nextMonthBtn.addEventListener('click', () => {
  currentMonth++;
  if (currentMonth > 11) {
    currentMonth = 0;
    currentYear++;
  }
  renderCalendar();
});

initSelectors();
renderCalendar();
