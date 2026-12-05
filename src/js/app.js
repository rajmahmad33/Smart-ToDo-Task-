/* ==========================================================================
   Smart To-Do List Application — JavaScript Logic
   Handles adding, completing, deleting, filtering, and saving tasks
   automatically using browser Local Storage.
   ========================================================================== */

// Key name used to store and retrieve tasks in browser Local Storage
const STORAGE_KEY = 'smartTodoTasks';

// Application state
let tasks = loadTasksFromStorage();
let selectedCategory = 'All';
let selectedStatus = 'all';

// DOM element references
const taskForm = document.getElementById('task-form');
const taskInput = document.getElementById('task-input');
const categorySelect = document.getElementById('category-select');
const formError = document.getElementById('form-error');

const taskListElement = document.getElementById('task-list');
const emptyState = document.getElementById('empty-state');
const emptyTitle = document.getElementById('empty-title');
const emptyDesc = document.getElementById('empty-desc');

const currentViewTitle = document.getElementById('current-view-title');
const currentDateElement = document.getElementById('current-date');
const clearCompletedBtn = document.getElementById('clear-completed-btn');

// Statistics elements
const statTotal = document.getElementById('stat-total');
const statCompleted = document.getElementById('stat-completed');
const statPending = document.getElementById('stat-pending');

// Sidebar category count elements
const countAll = document.getElementById('count-all');
const countCollege = document.getElementById('count-college');
const countPersonal = document.getElementById('count-personal');
const countOther = document.getElementById('count-other');

const categoryButtons = document.querySelectorAll('.nav-btn');
const statusTabButtons = document.querySelectorAll('.tab-btn');

/* --------------------------------------------------------------------------
   1. Local Storage Functions
   -------------------------------------------------------------------------- */

/**
 * Loads saved tasks from browser Local Storage.
 * Returns an empty array if nothing is saved yet or if data is invalid.
 */
function loadTasksFromStorage() {
  try {
    const rawData = localStorage.getItem(STORAGE_KEY);
    if (!rawData) {
      return [];
    }
    const parsed = JSON.parse(rawData);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

/**
 * Saves the current tasks array into browser Local Storage as a JSON string.
 */
function saveTasksToStorage() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
}

/* --------------------------------------------------------------------------
   2. Task Operations (Add, Complete, Delete)
   -------------------------------------------------------------------------- */

/**
 * Creates a new task object, saves it, and updates the page.
 */
function addTask(titleText, categoryName) {
  const cleanedTitle = titleText.trim();

  // Do not allow empty tasks
  if (cleanedTitle === '') {
    showFormError('Please enter a task name before clicking Add Task.');
    taskInput.focus();
    return;
  }

  hideFormError();

  const newTask = {
    id: Date.now().toString() + '-' + Math.random().toString(36).slice(2, 6),
    title: cleanedTitle,
    category: categoryName,
    completed: false,
    createdAt: new Date().toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
    }),
  };

  // Add the newest task to the top of the list
  tasks.unshift(newTask);
  saveTasksToStorage();

  // Reset input field
  taskInput.value = '';
  taskInput.focus();

  // If user is viewing a different category or only "Completed", switch to show the new task
  if (selectedCategory !== 'All' && selectedCategory !== categoryName) {
    setActiveCategory('All');
  }
  if (selectedStatus === 'completed') {
    setActiveStatus('all');
  }

  renderApp();
}

/**
 * Toggles a task between completed and pending states.
 */
function toggleTaskComplete(taskId) {
  tasks = tasks.map((task) => {
    if (task.id === taskId) {
      return { ...task, completed: !task.completed };
    }
    return task;
  });

  saveTasksToStorage();
  renderApp();
}

/**
 * Deletes a single task by its unique ID.
 */
function deleteTask(taskId) {
  tasks = tasks.filter((task) => task.id !== taskId);
  saveTasksToStorage();
  renderApp();
}

/**
 * Removes all completed tasks at once.
 */
function clearCompletedTasks() {
  tasks = tasks.filter((task) => !task.completed);
  saveTasksToStorage();
  renderApp();
}

/* --------------------------------------------------------------------------
   3. Validation & Filter Helpers
   -------------------------------------------------------------------------- */

function showFormError(message) {
  formError.textContent = message;
  formError.hidden = false;
  taskInput.classList.add('is-invalid');
}

function hideFormError() {
  formError.textContent = '';
  formError.hidden = true;
  taskInput.classList.remove('is-invalid');
}

function setActiveCategory(category) {
  selectedCategory = category;

  categoryButtons.forEach((button) => {
    const isSelected = button.dataset.category === category;
    button.classList.toggle('is-active', isSelected);
  });

  currentViewTitle.textContent = category === 'All' ? 'All Tasks' : category;

  // Match the dropdown to the selected category for convenience
  if (category !== 'All') {
    categorySelect.value = category;
  }
}

function setActiveStatus(status) {
  selectedStatus = status;

  statusTabButtons.forEach((button) => {
    const isSelected = button.dataset.status === status;
    button.classList.toggle('is-active', isSelected);
    button.setAttribute('aria-selected', String(isSelected));
  });
}

/* --------------------------------------------------------------------------
   4. Rendering UI (Statistics & Task List)
   -------------------------------------------------------------------------- */

/**
 * Updates Total, Completed, Pending statistics and sidebar category counts.
 */
function updateStatistics() {
  const totalCount = tasks.length;
  const completedCount = tasks.filter((task) => task.completed).length;
  const pendingCount = totalCount - completedCount;

  statTotal.textContent = String(totalCount);
  statCompleted.textContent = String(completedCount);
  statPending.textContent = String(pendingCount);

  // Update category counts in sidebar
  countAll.textContent = String(totalCount);
  countCollege.textContent = String(
    tasks.filter((task) => task.category === 'College').length
  );
  countPersonal.textContent = String(
    tasks.filter((task) => task.category === 'Personal').length
  );
  countOther.textContent = String(
    tasks.filter((task) => task.category === 'Other').length
  );

  // Show "Clear Completed" button only when there is at least one completed task
  clearCompletedBtn.hidden = completedCount === 0;
}

/**
 * Returns tasks filtered by the selected category and status.
 */
function getFilteredTasks() {
  return tasks.filter((task) => {
    const matchesCategory =
      selectedCategory === 'All' || task.category === selectedCategory;

    const matchesStatus =
      selectedStatus === 'all' ||
      (selectedStatus === 'completed' && task.completed) ||
      (selectedStatus === 'pending' && !task.completed);

    return matchesCategory && matchesStatus;
  });
}

/**
 * Renders the task list items or displays a helpful empty state message.
 */
function renderTaskList() {
  const filteredTasks = getFilteredTasks();
  taskListElement.innerHTML = '';

  if (filteredTasks.length === 0) {
    emptyState.hidden = false;

    if (tasks.length === 0) {
      emptyTitle.textContent = 'No tasks yet';
      emptyDesc.textContent =
        'Add your first study or daily task above to get started.';
    } else {
      emptyTitle.textContent = 'No matching tasks';
      emptyDesc.textContent =
        'Try switching the category or status filter to view your other tasks.';
    }
    return;
  }

  emptyState.hidden = true;

  filteredTasks.forEach((task) => {
    const listItem = document.createElement('li');
    listItem.className = task.completed ? 'task-item is-completed' : 'task-item';

    // Left container: checkbox + task text & metadata
    const leftGroup = document.createElement('div');
    leftGroup.className = 'task-left';

    const checkboxId = `task-checkbox-${task.id}`;
    const checkbox = document.createElement('input');
    checkbox.type = 'checkbox';
    checkbox.id = checkboxId;
    checkbox.className = 'task-checkbox';
    checkbox.checked = task.completed;
    checkbox.setAttribute('aria-label', `Mark "${task.title}" as completed`);
    checkbox.addEventListener('change', () => toggleTaskComplete(task.id));

    const contentLabel = document.createElement('label');
    contentLabel.className = 'task-content';
    contentLabel.htmlFor = checkboxId;

    const titleSpan = document.createElement('span');
    titleSpan.className = 'task-title';
    titleSpan.textContent = task.title;

    const metaRow = document.createElement('span');
    metaRow.className = 'task-meta';

    const categorySpan = document.createElement('span');
    categorySpan.textContent = task.category;

    const separatorOne = document.createElement('span');
    separatorOne.setAttribute('aria-hidden', 'true');
    separatorOne.textContent = '·';

    const statusSpan = document.createElement('span');
    statusSpan.className = task.completed
      ? 'task-status-text is-completed'
      : 'task-status-text is-pending';
    statusSpan.textContent = task.completed ? 'Completed' : 'Pending';

    metaRow.appendChild(categorySpan);
    metaRow.appendChild(separatorOne);
    metaRow.appendChild(statusSpan);

    if (task.createdAt) {
      const separatorTwo = document.createElement('span');
      separatorTwo.setAttribute('aria-hidden', 'true');
      separatorTwo.textContent = '·';

      const dateSpan = document.createElement('span');
      dateSpan.textContent = `Added ${task.createdAt}`;

      metaRow.appendChild(separatorTwo);
      metaRow.appendChild(dateSpan);
    }

    contentLabel.appendChild(titleSpan);
    contentLabel.appendChild(metaRow);

    leftGroup.appendChild(checkbox);
    leftGroup.appendChild(contentLabel);

    // Right side: Delete button
    const deleteButton = document.createElement('button');
    deleteButton.type = 'button';
    deleteButton.className = 'delete-btn';
    deleteButton.setAttribute('aria-label', `Delete "${task.title}"`);
    deleteButton.innerHTML = `
      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
        <polyline points="3 6 5 6 21 6"></polyline>
        <path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"></path>
        <path d="M10 11v6"></path>
        <path d="M14 11v6"></path>
        <path d="M9 6V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2"></path>
      </svg>
      <span class="delete-label">Delete</span>
    `;
    deleteButton.addEventListener('click', () => deleteTask(task.id));

    listItem.appendChild(leftGroup);
    listItem.appendChild(deleteButton);

    taskListElement.appendChild(listItem);
  });
}

/**
 * Updates both the statistics and the task list together.
 */
function renderApp() {
  updateStatistics();
  renderTaskList();
}

/**
 * Displays today's date in the dashboard header.
 */
function renderTodayDate() {
  const todayFormatted = new Date().toLocaleDateString('en-US', {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
    year: 'numeric',
  });
  currentDateElement.textContent = todayFormatted;
}

/* --------------------------------------------------------------------------
   5. Event Listeners & Initial Startup
   -------------------------------------------------------------------------- */

taskForm.addEventListener('submit', (event) => {
  event.preventDefault();
  addTask(taskInput.value, categorySelect.value);
});

taskInput.addEventListener('input', () => {
  if (taskInput.value.trim() !== '') {
    hideFormError();
  }
});

categoryButtons.forEach((button) => {
  button.addEventListener('click', () => {
    setActiveCategory(button.dataset.category);
    renderApp();
  });
});

statusTabButtons.forEach((button) => {
  button.addEventListener('click', () => {
    setActiveStatus(button.dataset.status);
    renderApp();
  });
});

clearCompletedBtn.addEventListener('click', clearCompletedTasks);

// Initialize the application when the page loads
renderTodayDate();
renderApp();
