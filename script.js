document.addEventListener('DOMContentLoaded', () => {
  // DOM Elements
  const todoForm = document.getElementById('todo-form');
  const todoInput = document.getElementById('todo-input');
  const todoList = document.getElementById('todo-list');
  const emptyState = document.getElementById('empty-state');
  const taskCounter = document.getElementById('task-counter');
  const filterBtns = document.querySelectorAll('.filter-btn');
  const clearCompletedBtn = document.getElementById('clear-completed-btn');
  const dateDisplay = document.getElementById('date-display');

  // App State
  let todos = JSON.parse(localStorage.getItem('todos')) || [];
  let currentFilter = 'all';

  // Display Current Date
  function updateDateDisplay() {
    const options = { weekday: 'short', month: 'short', day: 'numeric' };
    const today = new Date();
    dateDisplay.textContent = today.toLocaleDateString('en-US', options);
  }

  // Save to LocalStorage
  function saveTodos() {
    localStorage.setItem('todos', JSON.stringify(todos));
  }

  // Render Todos
  function render() {
    todoList.innerHTML = '';

    // Filter todos
    const filteredTodos = todos.filter((todo) => {
      if (currentFilter === 'active') return !todo.completed;
      if (currentFilter === 'completed') return todo.completed;
      return true;
    });

    // Handle Empty State
    if (filteredTodos.length === 0) {
      emptyState.classList.remove('hidden');
    } else {
      emptyState.classList.add('hidden');
    }

    // Render list items
    filteredTodos.forEach((todo) => {
      const li = document.createElement('li');
      li.className = `todo-item ${todo.completed ? 'completed' : ''}`;
      li.dataset.id = todo.id;

      li.innerHTML = `
        <div class="item-left">
          <label class="checkbox-container">
            <input type="checkbox" ${todo.completed ? 'checked' : ''} aria-label="Toggle task completion">
            <span class="checkmark">
              <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round">
                <polyline points="20 6 9 17 4 12"></polyline>
              </svg>
            </span>
          </label>
          <span class="todo-text">${escapeHTML(todo.text)}</span>
        </div>
        <div class="item-actions">
          <button class="btn-icon btn-edit" title="Edit Task" aria-label="Edit Task">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
              <path d="M12 20h9"></path>
              <path d="M16.5 3.5a2.121 2.121 0 0 1 3 3L7 19l-4 1 1-4L16.5 3.5z"></path>
            </svg>
          </button>
          <button class="btn-icon btn-delete" title="Delete Task" aria-label="Delete Task">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
              <polyline points="3 6 5 6 21 6"></polyline>
              <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path>
            </svg>
          </button>
        </div>
      `;

      // Event listener for Checkbox
      const checkbox = li.querySelector('input[type="checkbox"]');
      checkbox.addEventListener('change', () => toggleTodo(todo.id));

      // Event listener for Edit
      const editBtn = li.querySelector('.btn-edit');
      editBtn.addEventListener('click', () => startEditing(li, todo));

      // Double-click text to edit
      const todoTextEl = li.querySelector('.todo-text');
      todoTextEl.addEventListener('dblclick', () => startEditing(li, todo));

      // Event listener for Delete
      const deleteBtn = li.querySelector('.btn-delete');
      deleteBtn.addEventListener('click', () => deleteTodo(todo.id));

      todoList.appendChild(li);
    });

    // Update counter
    const activeCount = todos.filter((todo) => !todo.completed).length;
    taskCounter.textContent = `${activeCount} ${activeCount === 1 ? 'item' : 'items'} left`;
  }

  // Add Todo
  todoForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const text = todoInput.value.trim();
    if (!text) return;

    const newTodo = {
      id: Date.now().toString(),
      text: text,
      completed: false,
      createdAt: new Date().toISOString(),
    };

    todos.unshift(newTodo);
    saveTodos();
    render();
    todoInput.value = '';
  });

  // Toggle Todo Completion
  function toggleTodo(id) {
    todos = todos.map((todo) => {
      if (todo.id === id) {
        return { ...todo, completed: !todo.completed };
      }
      return todo;
    });
    saveTodos();
    render();
  }

  // Edit Todo Inline
  function startEditing(li, todo) {
    const itemLeft = li.querySelector('.item-left');
    const todoTextEl = li.querySelector('.todo-text');
    const originalText = todo.text;

    const input = document.createElement('input');
    input.type = 'text';
    input.className = 'edit-input';
    input.value = originalText;

    itemLeft.replaceChild(input, todoTextEl);
    input.focus();
    input.select();

    function finishEditing() {
      const newText = input.value.trim();
      if (newText && newText !== originalText) {
        todos = todos.map((t) => (t.id === todo.id ? { ...t, text: newText } : t));
        saveTodos();
      }
      render();
    }

    input.addEventListener('blur', finishEditing);
    input.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') {
        finishEditing();
      } else if (e.key === 'Escape') {
        render(); // cancel edit
      }
    });
  }

  // Delete Todo
  function deleteTodo(id) {
    todos = todos.filter((todo) => todo.id !== id);
    saveTodos();
    render();
  }

  // Clear Completed
  clearCompletedBtn.addEventListener('click', () => {
    todos = todos.filter((todo) => !todo.completed);
    saveTodos();
    render();
  });

  // Filter Buttons
  filterBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      filterBtns.forEach((b) => {
        b.classList.remove('active');
        b.setAttribute('aria-selected', 'false');
      });
      btn.classList.add('active');
      btn.setAttribute('aria-selected', 'true');
      currentFilter = btn.dataset.filter;
      render();
    });
  });

  // Utility: Escape HTML to prevent XSS
  function escapeHTML(str) {
    const div = document.createElement('div');
    div.textContent = str;
    return div.innerHTML;
  }

  // Initialize App
  updateDateDisplay();
  render();
});
