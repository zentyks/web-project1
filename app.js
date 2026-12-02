const WORKOUT_API = "https://wger.de/api/v2/exerciseinfo/?limit=5&language=2";
const STORAGE_KEY = "todos_with_workout_api";

const todoForm = document.getElementById("todoForm");
const todoInput = document.getElementById("todoInput");
const workoutBtn = document.getElementById("workoutBtn");
const todoList = document.getElementById("todoList");

let todos = JSON.parse(localStorage.getItem(STORAGE_KEY)) || [];

// 1. Загрузка упражнений из Wger REST API (GET)
async function loadWorkoutPlan() {
  workoutBtn.disabled = true;
  workoutBtn.textContent = "Loading...";

  try {
    const offset = Math.floor(Math.random() * 50);
    const response = await fetch(`${WORKOUT_API}&offset=${offset}`);
    const data = await response.json();

    data.results.forEach((item) => {
      const exerciseName =
        item.translations?.find((t) => t.language === 2)?.name ||
        item.translations?.[0]?.name;

      if (exerciseName) {
        todos.unshift({
          id: Date.now() + Math.random(),
          title: `Workout: ${exerciseName}`,
          completed: false
        });
      }
    });

    saveAndRender();
  } catch (error) {
    alert("Failed to load workout plan from API.");
  } finally {
    workoutBtn.disabled = false;
    workoutBtn.textContent = "Generate Workout (API)";
  }
}

// 2. Добавление своей задачи
function addTodo(event) {
  event.preventDefault();
  const title = todoInput.value.trim();
  if (!title) return;

  todos.unshift({
    id: Date.now(),
    title,
    completed: false
  });

  todoInput.value = "";
  saveAndRender();
}

// 3. Переключение статуса выполнения
function toggleTodo(id) {
  todos = todos.map((todo) =>
    todo.id === id ? { ...todo, completed: !todo.completed } : todo
  );
  saveAndRender();
}

// 4. Удаление задачи
function deleteTodo(id) {
  todos = todos.filter((todo) => todo.id !== id);
  saveAndRender();
}

// 5. Сохранение в localStorage и отрисовка
function saveAndRender() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(todos));
  todoList.innerHTML = "";

  todos.forEach((todo) => {
    const li = document.createElement("li");

    const left = document.createElement("div");
    left.className = "task-left";

    const checkbox = document.createElement("input");
    checkbox.type = "checkbox";
    checkbox.checked = todo.completed;
    checkbox.addEventListener("change", () => toggleTodo(todo.id));

    const span = document.createElement("span");
    span.textContent = todo.title;
    if (todo.completed) {
      span.classList.add("completed");
    }

    left.append(checkbox, span);

    const deleteBtn = document.createElement("button");
    deleteBtn.textContent = "Delete";
    deleteBtn.className = "delete-btn";
    deleteBtn.addEventListener("click", () => deleteTodo(todo.id));

    li.append(left, deleteBtn);
    todoList.appendChild(li);
  });
}

todoForm.addEventListener("submit", addTodo);
workoutBtn.addEventListener("click", loadWorkoutPlan);

saveAndRender();
