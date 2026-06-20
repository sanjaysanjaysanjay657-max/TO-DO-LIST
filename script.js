const STORAGE_KEY = 'todo-app-items';
const todoForm = document.getElementById('todo-form');
const todoInput = document.getElementById('todo-input');
const todoList = document.getElementById('todo-list');
const filterButtons = document.querySelectorAll('.filter-button');
const todoSummary = document.getElementById('todo-summary');

let todos = [];
let currentFilter = 'all';

function saveTodos() {
  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(todos));
}

function loadTodos() {
  const raw = window.localStorage.getItem(STORAGE_KEY);
  todos = raw ? JSON.parse(raw) : [];
}

function createTodoItem(taskText) {
  return {
    id: Date.now().toString(),
    text: taskText.trim(),
    completed: false,
    createdAt: new Date().toISOString(),
  };
}

function getFilteredTodos() {
  if (currentFilter === 'active') {
    return todos.filter((todo) => !todo.completed);
  }
  if (currentFilter === 'completed') {
    return todos.filter((todo) => todo.completed);
  }
  return todos;
}

function renderSummary() {
  const total = todos.length;
  const completed = todos.filter((todo) => todo.completed).length;
  const active = total - completed;
  todoSummary.textContent = `${active} active · ${completed} completed · ${total} total`;
}

function renderTodos() {
  const filtered = getFilteredTodos();
  todoList.innerHTML = '';

  if (filtered.length === 0) {
    const emptyItem = document.createElement('li');
    emptyItem.className = 'empty-state';
    emptyItem.textContent = 'No tasks here. Add a task to get started.';
    todoList.appendChild(emptyItem);
    renderSummary();
    return;
  }

  filtered.forEach((todo) => {
    const li = document.createElement('li');
    li.className = 'todo-item';
    li.dataset.id = todo.id;

    const label = document.createElement('label');
    const checkbox = document.createElement('input');
    checkbox.type = 'checkbox';
    checkbox.checked = todo.completed;
    checkbox.dataset.action = 'toggle';

    const textSpan = document.createElement('span');
    textSpan.className = `todo-text${todo.completed ? ' completed' : ''}`;
    textSpan.textContent = todo.text;
    textSpan.dataset.action = 'edit-target';

    label.appendChild(checkbox);
    label.appendChild(textSpan);

    const editButton = document.createElement('button');
    editButton.type = 'button';
    editButton.className = 'edit-button';
    editButton.textContent = 'Edit';
    editButton.dataset.action = 'edit';

    const deleteButton = document.createElement('button');
    deleteButton.type = 'button';
    deleteButton.className = 'delete-button';
    deleteButton.textContent = 'Delete';
    deleteButton.dataset.action = 'delete';

    li.appendChild(label);
    li.appendChild(editButton);
    li.appendChild(deleteButton);
    todoList.appendChild(li);
  });

  renderSummary();
}

function setFilter(filterName) {
  currentFilter = filterName;
  filterButtons.forEach((button) => {
    button.classList.toggle('active', button.dataset.filter === filterName);
  });
  renderTodos();
}

function updateTodoText(id, newText) {
  todos = todos.map((todo) => {
    if (todo.id !== id) return todo;
    return { ...todo, text: newText.trim() };
  });
  saveTodos();
  renderTodos();
}

function toggleTodoCompleted(id) {
  todos = todos.map((todo) => {
    if (todo.id !== id) return todo;
    return { ...todo, completed: !todo.completed };
  });
  saveTodos();
  renderTodos();
}

function removeTodo(id) {
  todos = todos.filter((todo) => todo.id !== id);
  saveTodos();
  renderTodos();
}

function startEditingItem(listItem, todo) {
  const input = document.createElement('input');
  input.type = 'text';
  input.className = 'todo-edit';
  input.value = todo.text;
  input.setAttribute('aria-label', 'Edit task');

  const saveHandler = () => {
    const text = input.value.trim();
    if (text) {
      updateTodoText(todo.id, text);
    } else {
      removeTodo(todo.id);
    }
  };

  input.addEventListener('keydown', (event) => {
    if (event.key === 'Enter') {
      saveHandler();
    }
    if (event.key === 'Escape') {
      renderTodos();
    }
  });

  input.addEventListener('blur', saveHandler);

  listItem.innerHTML = '';
  listItem.appendChild(input);
  input.focus();
}

function handleListClick(event) {
  const button = event.target.closest('[data-action]');
  if (!button) return;

  const listItem = button.closest('.todo-item');
  if (!listItem) return;

  const id = listItem.dataset.id;
  const action = button.dataset.action;

  if (action === 'toggle') {
    toggleTodoCompleted(id);
    return;
  }

  if (action === 'delete') {
    removeTodo(id);
    return;
  }

  if (action === 'edit') {
    const todo = todos.find((item) => item.id === id);
    if (todo) {
      startEditingItem(listItem, todo);
    }
    return;
  }
}

function handleLabelClick(event) {
  if (event.target.dataset.action === 'edit-target') {
    const listItem = event.target.closest('.todo-item');
    const id = listItem?.dataset.id;
    const todo = todos.find((item) => item.id === id);
    if (todo) {
      startEditingItem(listItem, todo);
    }
  }
}

todoForm.addEventListener('submit', (event) => {
  event.preventDefault();
  const value = todoInput.value.trim();
  if (!value) return;

  todos.push(createTodoItem(value));
  todoInput.value = '';
  saveTodos();
  renderTodos();
});

todoList.addEventListener('click', handleListClick);
todoList.addEventListener('click', handleLabelClick);

filterButtons.forEach((button) => {
  button.addEventListener('click', () => {
    setFilter(button.dataset.filter);
  });
});

window.addEventListener('DOMContentLoaded', () => {
  loadTodos();
  renderTodos();
});
