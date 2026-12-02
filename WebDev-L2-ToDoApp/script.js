
const STORAGE_KEY = "taskflowTasks";

let tasks = [];
let currentFilter = "all";
let editingTaskId = null;

// DOM elements
const taskList = document.getElementById("taskList");
const taskModal = document.getElementById("taskModal");
const taskForm = document.getElementById("taskForm");
const taskTitle = document.getElementById("taskTitle");
const taskDescription = document.getElementById("taskDescription");
const taskPriority = document.getElementById("taskPriority");
const taskDate = document.getElementById("taskDate");
const searchInput = document.getElementById("searchInput");

// Load saved tasks
function loadTasks() {
    try {
        const savedTasks = JSON.parse(localStorage.getItem(STORAGE_KEY));
        tasks = Array.isArray(savedTasks) ? savedTasks : [];
    } catch (error) {
        tasks = [];
    }
}

// Save tasks
function saveTasks() {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
}

// Create a unique ID
function createId() {
    return Date.now().toString() + Math.random().toString(16).slice(2);
}

// Safe HTML text
function escapeHTML(value) {
    return String(value ?? "").replace(/[&<>"']/g, character => {
        const entities = {
            "&": "&amp;",
            "<": "&lt;",
            ">": "&gt;",
            '"': "&quot;",
            "'": "&#039;"
        };

        return entities[character];
    });
}

// Format date
function formatDate(dateValue) {
    if (!dateValue) return "No due date";

    const date = new Date(dateValue + "T00:00:00");

    return date.toLocaleDateString("en-US", {
        month: "short",
        day: "numeric",
        year: "numeric"
    });
}

// Display today's date
function showTodayDate() {
    const dateElement = document.getElementById("todayDate");

    dateElement.textContent = new Date().toLocaleDateString("en-US", {
        weekday: "short",
        month: "short",
        day: "numeric",
        year: "numeric"
    });
}

// Open modal
function openModal(task = null) {
    taskModal.classList.add("show");
    document.body.style.overflow = "hidden";

    if (task) {
        editingTaskId = task.id;

        document.getElementById("modalTitle").textContent = "Edit Task";
        document.getElementById("saveTaskBtn").textContent = "Save Changes";

        taskTitle.value = task.title;
        taskDescription.value = task.description || "";
        taskPriority.value = task.priority || "medium";
        taskDate.value = task.dueDate || "";
    } else {
        editingTaskId = null;

        document.getElementById("modalTitle").textContent = "Create New Task";
        document.getElementById("saveTaskBtn").textContent = "Create Task";

        taskForm.reset();
        taskPriority.value = "medium";
    }

    setTimeout(() => taskTitle.focus(), 100);
}

// Close modal
function closeModal() {
    taskModal.classList.remove("show");
    document.body.style.overflow = "";
    editingTaskId = null;
    taskForm.reset();
}

// Add or edit task
taskForm.addEventListener("submit", function(event) {
    event.preventDefault();

    const title = taskTitle.value.trim();
    const description = taskDescription.value.trim();
    const priority = taskPriority.value;
    const dueDate = taskDate.value;

    if (!title) {
        alert("Please enter a task title.");
        return;
    }

    if (editingTaskId) {
        const task = tasks.find(item => item.id === editingTaskId);

        if (task) {
            task.title = title;
            task.description = description;
            task.priority = priority;
            task.dueDate = dueDate;
        }
    } else {
        const newTask = {
            id: createId(),
            title,
            description,
            priority,
            dueDate,
            completed: false,
            createdAt: new Date().toISOString()
        };

        tasks.unshift(newTask);
    }

    saveTasks();
    closeModal();
    renderApp();
});

// Render task list
function renderTasks() {
    const searchTerm = searchInput.value.trim().toLowerCase();

    let filteredTasks = tasks.filter(task => {
        if (currentFilter === "pending" && task.completed) {
            return false;
        }

        if (currentFilter === "completed" && !task.completed) {
            return false;
        }

        const searchableText =
            `${task.title} ${task.description || ""}`.toLowerCase();

        return searchableText.includes(searchTerm);
    });

    if (filteredTasks.length === 0) {
        let message = "No tasks found.";

        if (searchTerm) {
            message = "Try searching with another keyword.";
        } else if (currentFilter === "pending") {
            message = "You have no pending tasks right now.";
        } else if (currentFilter === "completed") {
            message = "Completed tasks will appear here.";
        } else if (tasks.length === 0) {
            message = "Create your first task and get started!";
        }

        taskList.innerHTML = `
            <div class="empty-state">
                <div class="empty-icon">✦</div>
                <h3>Nothing here yet</h3>
                <p>${escapeHTML(message)}</p>
            </div>
        `;

        return;
    }

    taskList.innerHTML = filteredTasks.map(task => `
        <article class="task-item ${task.completed ? "is-completed" : ""}">

            <input
                type="checkbox"
                class="task-check"
                data-action="toggle"
                data-id="${escapeHTML(task.id)}"
                ${task.completed ? "checked" : ""}
                aria-label="Mark task complete"
            >

            <div class="task-info">
                <h3>${escapeHTML(task.title)}</h3>

                ${task.description
                    ? `<p>${escapeHTML(task.description)}</p>`
                    : ""
                }

                <div class="task-meta">
                    <span class="priority ${escapeHTML(task.priority)}">
                        ${escapeHTML(task.priority)} Priority
                    </span>

                    <span class="task-date">
                        ◷ ${escapeHTML(formatDate(task.dueDate))}
                    </span>
                </div>
            </div>

            <div class="task-actions">
                <button
                    class="task-action"
                    data-action="edit"
                    data-id="${escapeHTML(task.id)}"
                    aria-label="Edit task"
                    title="Edit"
                >✎</button>

                <button
                    class="task-action delete"
                    data-action="delete"
                    data-id="${escapeHTML(task.id)}"
                    aria-label="Delete task"
                    title="Delete"
                >×</button>
            </div>

        </article>
    `).join("");
}

// Update statistics
function updateStatistics() {
    const total = tasks.length;
    const completed = tasks.filter(task => task.completed).length;
    const pending = total - completed;
    const rate = total === 0 ? 0 : Math.round((completed / total) * 100);

    document.getElementById("totalTasks").textContent = total;
    document.getElementById("pendingTasks").textContent = pending;
    document.getElementById("completedTasks").textContent = completed;
    document.getElementById("completionRate").textContent = rate + "%";

    document.getElementById("progressPercent").textContent = rate + "%";
    document.getElementById("progressCompleted").textContent = completed;
    document.getElementById("progressRemaining").textContent = pending;

    const circle = document.getElementById("progressCircle");
    const degrees = rate * 3.6;

    circle.style.background =
        `conic-gradient(#986dff 0deg ${degrees}deg, #302b48 ${degrees}deg 360deg)`;

    let message = "Start completing tasks to track your progress.";

    if (rate === 100 && total > 0) {
        message = "Amazing! You have completed all your tasks!";
    } else if (rate >= 70) {
        message = "Great work! You are almost there.";
    } else if (rate >= 30) {
        message = "Nice progress! Keep moving forward.";
    } else if (completed > 0) {
        message = "Good start! Keep building your momentum.";
    }

    document.getElementById("progressMessage").textContent = message;
}

// Update active filter buttons
function updateFilterButtons() {
    document.querySelectorAll(".filter-btn").forEach(button => {
        button.classList.toggle(
            "active",
            button.dataset.filter === currentFilter
        );
    });

    document.querySelectorAll(".nav-item").forEach(button => {
        button.classList.toggle(
            "active",
            button.dataset.filter === currentFilter
        );
    });
}

// Render entire app
function renderApp() {
    renderTasks();
    updateStatistics();
    updateFilterButtons();
}

// Filter buttons
document.querySelectorAll(".filter-btn, .nav-item").forEach(button => {
    button.addEventListener("click", () => {
        currentFilter = button.dataset.filter;
        renderApp();
    });
});

// Search
searchInput.addEventListener("input", renderTasks);

// Add task buttons
document.getElementById("addTaskBtn").addEventListener("click", () => {
    openModal();
});

document.getElementById("bannerAddBtn").addEventListener("click", () => {
    openModal();
});

// Close modal buttons
document.getElementById("closeModalBtn").addEventListener("click", closeModal);
document.getElementById("cancelBtn").addEventListener("click", closeModal);

// Close modal when clicking outside
taskModal.addEventListener("click", event => {
    if (event.target === taskModal) {
        closeModal();
    }
});

// Close modal with Escape
document.addEventListener("keydown", event => {
    if (event.key === "Escape" && taskModal.classList.contains("show")) {
        closeModal();
    }
});

// Task actions using event delegation
taskList.addEventListener("click", function(event) {
    const button = event.target.closest("button[data-action]");

    if (!button) return;

    const taskId = button.dataset.id;
    const action = button.dataset.action;

    if (action === "edit") {
        const task = tasks.find(item => item.id === taskId);

        if (task) {
            openModal(task);
        }
    }

    if (action === "delete") {
        const confirmed = confirm("Are you sure you want to delete this task?");

        if (!confirmed) return;

        tasks = tasks.filter(item => item.id !== taskId);
        saveTasks();
        renderApp();
    }
});

// Complete / uncomplete task
taskList.addEventListener("change", function(event) {
    const checkbox = event.target.closest('input[data-action="toggle"]');

    if (!checkbox) return;

    const task = tasks.find(item => item.id === checkbox.dataset.id);

    if (task) {
        task.completed = checkbox.checked;
        saveTasks();
        renderApp();
    }
});

// Start app
loadTasks();
showTodayDate();
renderApp();
