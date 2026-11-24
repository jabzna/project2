const starterTasks = [
  { id: 1, title: "Water the plants", tag: "PERSONAL", done: true },
  { id: 2, title: "Reply to messages", tag: "LIFE ADMIN", done: true },
  { id: 3, title: "Work on my project", tag: "FOCUS", done: false },
  { id: 4, title: "Go for a little walk", tag: "WELLNESS", done: false },
  { id: 5, title: "Read before bed", tag: "PERSONAL", done: false }
];
const taskList = document.querySelector("#task-list");
const taskForm = document.querySelector("#task-form");
const taskInput = document.querySelector("#task-input");
const noteTitle = document.querySelector("#note-title");
const noteEntry = document.querySelector("#note-entry");
const wordCount = document.querySelector("#word-count");
let tasks = load("scribble-demo-tasks", starterTasks);
let selectedDate = new Date(2026, 10, 23);
let displayedMonth = new Date(selectedDate.getFullYear(), selectedDate.getMonth(), 1);
function load(key, fallback) {
  try {
    const saved = localStorage.getItem(key);
    return saved ? JSON.parse(saved) : structuredClone(fallback);
  } catch {
    return structuredClone(fallback);
  }
}
function save(key, value) {
  localStorage.setItem(key, JSON.stringify(value));
}
function dateKey(date) {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}
// Give older saved tasks a date so they remain visible after this update.
tasks = tasks.map((task) => ({ ...task, date: task.date || dateKey(selectedDate) }));
save("scribble-demo-tasks", tasks);
function renderTasks() {
  taskList.innerHTML = "";
  const dailyTasks = tasks.filter((task) => task.date === dateKey(selectedDate));

  dailyTasks.forEach((task) => {
    const li = document.createElement("li");
    li.className = `task-item${task.done ? " done" : ""}`;

    const check = document.createElement("button");
    check.type = "button";
    check.className = `task-check${task.done ? " checked" : ""}`;
    check.textContent = task.done ? "✓" : "";
    check.setAttribute("aria-label", task.done ? "Mark task incomplete" : "Mark task complete");
    check.addEventListener("click", () => {
      task.done = !task.done;
      save("scribble-demo-tasks", tasks);
      renderTasks();
    });

    const title = document.createElement("span");
    title.className = "task-text";
    title.textContent = task.title;

    const tag = document.createElement("span");
    tag.className = `task-tag ${tagClass(task.tag)}`;
    tag.textContent = task.tag;

    const remove = document.createElement("button");
    remove.type = "button";
    remove.className = "delete-task";
    remove.setAttribute("aria-label", `Delete ${task.title}`);
    remove.textContent = "×";
    remove.addEventListener("click", () => {
      tasks = tasks.filter((item) => item.id !== task.id);
      save("scribble-demo-tasks", tasks);
      renderTasks();
    });

    li.append(check, title, tag, remove);
    taskList.append(li);
  });

  const completed = dailyTasks.filter((task) => task.done).length;
  const total = dailyTasks.length;
  const percent = total ? Math.round((completed / total) * 100) : 0;
  document.querySelector("#completed-count").innerHTML = `${completed} <small>/ ${total}</small>`;
  document.querySelector("#remaining-count").textContent = total - completed;

  const progressPercent = document.querySelector("#progress-percent");
  if (progressPercent) {
    progressPercent.innerHTML = `${percent}<small>%</small>`;
  }

  document.querySelector("#progress-fill").style.width = `${percent}%`;
  document.querySelector("#progress-label").textContent = `${completed} of ${total} done`;
}
function tagClass(tag) {
  return (
    { PERSONAL: "tag-personal", "LIFE ADMIN": "tag-life", FOCUS: "tag-focus", WELLNESS: "tag-wellness" }[tag] ||
    "tag-personal"
  );
}
taskForm.addEventListener("submit", (event) => {
  event.preventDefault();
  const title = taskInput.value.trim();
  if (!title) return;
  tasks.push({ id: Date.now(), title, tag: "PERSONAL", done: false, date: dateKey(selectedDate) });
  save("scribble-demo-tasks", tasks);
  taskInput.value = "";
  renderTasks();
});
document.querySelector("#clear-completed").addEventListener("click", () => {
  tasks = tasks.filter((task) => task.date !== dateKey(selectedDate) || !task.done);
  save("scribble-demo-tasks", tasks);
  renderTasks();
});
function renderCalendar() {
  const year = displayedMonth.getFullYear();
  const month = displayedMonth.getMonth();
  document.querySelector("#month-title").textContent = displayedMonth.toLocaleDateString("en", {
    month: "long",
    year: "numeric"
  });
  const grid = document.querySelector("#calendar-days");
  grid.innerHTML = "";
  const firstDay = new Date(year, month, 1).getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const daysInPreviousMonth = new Date(year, month, 0).getDate();
  const todayKey = dateKey(new Date(2026, 10, 23));
  for (let cell = 0; cell < 42; cell++) {
    let day,
      date,
      other = false;
    if (cell < firstDay) {
      day = daysInPreviousMonth - firstDay + cell + 1;
      date = new Date(year, month - 1, day);
      other = true;
    } else if (cell >= firstDay + daysInMonth) {
      day = cell - firstDay - daysInMonth + 1;
      date = new Date(year, month + 1, day);
      other = true;
    } else {
      day = cell - firstDay + 1;
      date = new Date(year, month, day);
    }
    const button = document.createElement("button");
    button.type = "button";
    button.className = "calendar-day";
    if (other) button.classList.add("other-month");
    if (dateKey(date) === todayKey) button.classList.add("today");
    if (dateKey(date) === dateKey(selectedDate)) button.classList.add("selected");
    button.textContent = day;
    button.setAttribute("aria-label", date.toLocaleDateString("en", { dateStyle: "full" }));
    button.addEventListener("click", () => {
      selectedDate = date;
      updateDateLabels();
      renderCalendar();
      renderTasks();
      loadNoteForSelectedDate();
    });
    grid.append(button);
  }
}
function updateDateLabels() {
  const label = selectedDate
    .toLocaleDateString("en", { weekday: "long", month: "short", day: "numeric" })
    .toUpperCase();
  document.querySelector("#top-date").textContent = label;
}
document.querySelector("#prev-month").addEventListener("click", () => {
  displayedMonth.setMonth(displayedMonth.getMonth() - 1);
  renderCalendar();
});
document.querySelector("#next-month").addEventListener("click", () => {
  displayedMonth.setMonth(displayedMonth.getMonth() + 1);
  renderCalendar();
});
function loadNoteForSelectedDate() {
  const entry = load(`scribble-demo-note-${dateKey(selectedDate)}`, { title: "", content: "" });
  noteTitle.value = entry.title;
  noteEntry.value = entry.content;
  updateWordCount();
}
function saveNote() {
  save(`scribble-demo-note-${dateKey(selectedDate)}`, { title: noteTitle.value, content: noteEntry.value });
  updateWordCount();
}
function updateWordCount() {
  const words = noteEntry.value.trim() ? noteEntry.value.trim().split(/\s+/).length : 0;
  wordCount.textContent = `${words} ${words === 1 ? "word" : "words"}`;
}
noteTitle.addEventListener("input", saveNote);
noteEntry.addEventListener("input", saveNote);
document.querySelectorAll(".nav-link").forEach((link) => {
  link.addEventListener("click", () => {
    document.querySelectorAll(".nav-link").forEach((item) => item.classList.remove("active"));
    link.classList.add("active");
  });
});
updateDateLabels();
renderTasks();
renderCalendar();
loadNoteForSelectedDate();
