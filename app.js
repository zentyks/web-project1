const API = "https://jsonplaceholder.typicode.com/todos";
const STORAGE_KEY = "my_todos";

const form = document.getElementById("todoForm");
const input = document.getElementById("todoInput");
const list = document.getElementById("todoList");

const defaultTitles = [
  "Проверить работу GET-запроса",
  "Добавить новую задачу через форму",
  "Отметить выполненную задачу",
  "Загрузить проект на GitHub"
];

let todos = [];

// Сохранить текущий список в браузере
function saveTodos() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(todos));
}

// 1. Загрузить задачи (из localStorage или с API при первом запуске)
async function loadTodos() {
  const saved = localStorage.getItem(STORAGE_KEY);

  if (saved) {
    todos = JSON.parse(saved);
    render();
    return;
  }

  const res = await fetch(`${API}?_limit=4`);
  const data = await res.json();

  todos = data.map((item, index) => ({
    ...item,
    title: defaultTitles[index] || item.title
  }));

  saveTodos();
  render();
}

// 2. POST — добавить новую задачу
async function addTodo(title) {
  const res = await fetch(API, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ title, completed: false, userId: 1 })
  });
  const newTodo = await res.json();
  newTodo.id = Date.now();

  todos.unshift(newTodo);
  saveTodos();
  render();
}

// 3. PATCH — изменить статус выполнения
async function toggleTodo(id, completed) {
  await fetch(`${API}/${id}`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ completed })
  });

  todos = todos.map(t => (t.id === id ? { ...t, completed } : t));
  saveTodos();
  render();
}

// 4. DELETE — удалить задачу
async function deleteTodo(id) {
  await fetch(`${API}/${id}`, { method: "DELETE" });

  todos = todos.filter(t => t.id !== id);
  saveTodos();
  render();
}

// Отрисовка списка на странице
function render() {
  list.innerHTML = "";

  todos.forEach(todo => {
    const li = document.createElement("li");

    const label = document.createElement("label");
    const checkbox = document.createElement("input");
    checkbox.type = "checkbox";
    checkbox.checked = todo.completed;
    checkbox.onchange = () => toggleTodo(todo.id, checkbox.checked);

    const span = document.createElement("span");
    span.textContent = todo.title;
    if (todo.completed) span.className = "done";

    label.append(checkbox, span);

    const delBtn = document.createElement("button");
    delBtn.textContent = "Delete";
    delBtn.className = "delete-btn";
    delBtn.onclick = () => deleteTodo(todo.id);

    li.append(label, delBtn);
    list.appendChild(li);
  });
}

form.onsubmit = e => {
  e.preventDefault();
  if (!input.value.trim()) return;
  addTodo(input.value.trim());
  input.value = "";
};

loadTodos();
