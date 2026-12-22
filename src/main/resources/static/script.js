
const API = "/api/tasks";

const taskForm = document.getElementById("taskForm");
const tasksList = document.getElementById("tasksList");
const notice = document.getElementById("notice");

let tasks = [];
let editingId = null;
let noticeTimer;

const $ = (id) => document.getElementById(id);

$("todayDate").textContent = new Intl.DateTimeFormat("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric"
}).format(new Date());

function escapeHTML(value) {
    return String(value ?? "").replace(/[&<>"']/g, (char) => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;"
    })[char]);
}

function formatStatus(status) {
    return ({
        PENDING: "Pending",
        IN_PROGRESS: "In Progress",
        COMPLETED: "Completed"
    })[status] || status || "—";
}

function formatPriority(priority) {
    return priority
        ? priority.charAt(0) + priority.slice(1).toLowerCase()
        : "—";
}

function formatDate(date) {
    if (!date) return "No due date";

    const parsed = new Date(`${date}T00:00:00`);

    if (Number.isNaN(parsed.getTime())) return date;

    return new Intl.DateTimeFormat("en-IN", {
        day: "numeric",
        month: "short",
        year: "numeric"
    }).format(parsed);
}

function showNotice(message, type = "success") {
    clearTimeout(noticeTimer);

    notice.textContent = message;
    notice.className = `notice ${type}`;
    notice.hidden = false;

    noticeTimer = setTimeout(() => {
        notice.hidden = true;
    }, 6000);
}

async function request(url, options = {}) {
    let response;

    try {
        response = await fetch(url, {
            ...options,
            headers: {
                ...(options.body
                    ? { "Content-Type": "application/json" }
                    : {}),
                ...options.headers
            }
        });
    } catch {
        throw new Error(
            "Cannot connect to the backend. Make sure Spring Boot is running."
        );
    }

    const text = await response.text();
    let data = null;

    if (text) {
        try {
            data = JSON.parse(text);
        } catch {
            data = text;
        }
    }

    if (!response.ok) {
        let message;

        if (data && typeof data === "object") {
            message = data.message || data.detail || data.title;
        }

        if (!message && typeof data === "string") {
            message = data;
        }

        const error = new Error(
            message || `Request failed (${response.status}).`
        );

        error.status = response.status;
        throw error;
    }

    return data;
}

function getTaskId(task) {
    return task?.id ?? task?.taskId ?? null;
}

function updateStats() {
    $("totalCount").textContent = tasks.length;

    $("pendingCount").textContent =
        tasks.filter(task => task.status === "PENDING").length;

    $("progressCount").textContent =
        tasks.filter(task => task.status === "IN_PROGRESS").length;

    $("completedCount").textContent =
        tasks.filter(task => task.status === "COMPLETED").length;
}

function renderTasks() {
    const search = $("searchInput").value.trim().toLowerCase();
    const statusFilter = $("statusFilter").value;
    const priorityFilter = $("priorityFilter").value;

    const filtered = tasks.filter(task => {
        const searchableText =
            `${task.title || ""} ${task.description || ""}`.toLowerCase();

        return searchableText.includes(search)
            && (statusFilter === "ALL" || task.status === statusFilter)
            && (priorityFilter === "ALL" || task.priority === priorityFilter);
    });

    $("listCount").textContent = `(${filtered.length})`;

    if (filtered.length === 0) {
        tasksList.innerHTML = `
            <div class="empty-state">
                <h3>${tasks.length === 0 ? "No tasks yet!" : "No matching tasks"}</h3>
                <p>${tasks.length === 0
                    ? "Create your first task using the form."
                    : "Try changing your search or filters."}</p>
            </div>`;
        return;
    }

    tasksList.innerHTML = filtered.map(task => {
        const priorityClass = ({
            HIGH: "priority-high",
            MEDIUM: "priority-medium",
            LOW: "priority-low"
        })[task.priority] || "";

        const statusClass = ({
            COMPLETED: "status-completed",
            IN_PROGRESS: "status-progress",
            PENDING: "status-pending"
        })[task.status] || "";

        return `
            <article class="task-row">
                <div class="task-top">
                    <div>
                        <span class="task-id">
                            TASK #${escapeHTML(getTaskId(task))}
                        </span>
                        <h3 class="task-title">
                            ${escapeHTML(task.title)}
                        </h3>
                    </div>
                </div>

                <p class="task-description">
                    ${escapeHTML(task.description)}
                </p>

                <div class="task-meta">
                    <span class="pill ${priorityClass}">
                        ${escapeHTML(formatPriority(task.priority))} priority
                    </span>
                    <span class="pill ${statusClass}">
                        ${escapeHTML(formatStatus(task.status))}
                    </span>
                    <span class="due-date">
                        Due ${escapeHTML(formatDate(task.dueDate))}
                    </span>
                </div>

                <div class="task-actions">
                    <button class="secondary-button"
                            data-action="edit"
                            data-id="${escapeHTML(getTaskId(task))}">
                        Edit
                    </button>

                    <button class="danger-button"
                            data-action="delete"
                            data-id="${escapeHTML(getTaskId(task))}">
                        Delete
                    </button>
                </div>
            </article>`;
    }).join("");
}

async function loadTasks(showMessage = false) {
    tasksList.innerHTML = `
        <div class="empty-state">
            <h3>Loading tasks...</h3>
        </div>`;

    try {
        const result = await request(`${API}/getallTasks`);

        tasks = Array.isArray(result)
            ? result
            : Array.isArray(result?.data)
                ? result.data
                : Array.isArray(result?.content)
                    ? result.content
                    : [];

        updateStats();
        renderTasks();

        if (showMessage) {
            showNotice("Tasks refreshed successfully.", "success");
        }
    } catch (error) {
        tasks = [];
        updateStats();
        renderTasks();
        showNotice(error.message, "error");
    }
}

function resetForm() {
    taskForm.reset();
    editingId = null;

    $("formHeading").textContent = "Create a task";
    $("formEyebrow").textContent = "NEW TASK";
    $("submitButton").textContent = "Create task";
    $("cancelEdit").hidden = true;

    $("priority").value = "MEDIUM";
    $("status").value = "PENDING";
}

function startEditing(task) {
    editingId = getTaskId(task);

    $("title").value = task.title || "";
    $("description").value = task.description || "";
    $("dueDate").value = task.dueDate || "";
    $("priority").value = task.priority || "MEDIUM";
    $("status").value = task.status || "PENDING";

    $("formHeading").textContent = `Edit task #${editingId}`;
    $("formEyebrow").textContent = "UPDATE TASK";
    $("submitButton").textContent = "Save changes";
    $("cancelEdit").hidden = false;

    $("title").focus();
    window.scrollTo({ top: 0, behavior: "smooth" });
}

taskForm.addEventListener("submit", async (event) => {
    event.preventDefault();

    if (!taskForm.reportValidity()) return;

    const payload = {
        title: $("title").value.trim(),
        description: $("description").value.trim(),
        dueDate: $("dueDate").value,
        priority: $("priority").value,
        status: $("status").value
    };

    if (!payload.title || !payload.description) {
        showNotice("Title and description cannot be blank.", "error");
        return;
    }

    const button = $("submitButton");
    button.disabled = true;

    try {
        const isEditing = editingId !== null;

        const url = isEditing
            ? `${API}/updateTask/${editingId}`
            : `${API}/create`;

        const result = await request(url, {
            method: isEditing ? "PUT" : "POST",
            body: JSON.stringify(payload)
        });

        if (isEditing && result == null) {
            throw new Error("Task not found.");
        }

        resetForm();
        await loadTasks();

        showNotice(
            isEditing
                ? "Task updated successfully."
                : "Task created successfully.",
            "success"
        );
    } catch (error) {
        showNotice(error.message, "error");
    } finally {
        button.disabled = false;
    }
});

tasksList.addEventListener("click", async (event) => {
    const button = event.target.closest("button[data-action]");
    if (!button) return;

    const id = button.dataset.id;
    const action = button.dataset.action;

    if (action === "edit") {
        const task = tasks.find(
            item => String(getTaskId(item)) === id
        );

        if (task) startEditing(task);
        return;
    }

    if (action === "delete") {
        if (!confirm(`Delete task #${id}? This cannot be undone.`)) {
            return;
        }

        button.disabled = true;

        try {
            await request(`${API}/delete/${id}`, {
                method: "DELETE"
            });

            if (String(editingId) === id) resetForm();

            await loadTasks();
            showNotice(`Task #${id} deleted successfully.`, "success");
        } catch (error) {
            showNotice(error.message, "error");
            button.disabled = false;
        }
    }
});

// Centered TaskFlow-themed task lookup popup.
function openTaskModal() {
    $("taskModal").hidden = false;
    document.body.style.overflow = "hidden";
    $("closeTaskModal").focus();
}

function closeTaskModal() {
    $("taskModal").hidden = true;
    document.body.style.overflow = "";
    $("lookupId").focus();
}

function showTaskNotFound(id) {
    $("taskModalTitle").textContent = "Task Not Found";
    $("taskModalContent").innerHTML = `
        <div class="task-modal-not-found">
            <div class="task-modal-not-found-icon">?</div>
            <h3>Task not found!</h3>
            <p>We couldn't find a task with ID
               <strong>#${escapeHTML(id)}</strong>.<br>
               Please check the ID and try again.</p>
        </div>`;
    openTaskModal();
}

function showTaskDetails(task) {
    const id = getTaskId(task);
    $("taskModalTitle").textContent = "Task Details";
    $("taskModalContent").innerHTML = `
        <span class="task-modal-id">TASK #${escapeHTML(id)}</span>
        <div class="task-modal-detail">
            <span class="task-modal-label">Title</span>
            <span class="task-modal-value">${escapeHTML(task.title || "N/A")}</span>
        </div>
        <div class="task-modal-detail">
            <span class="task-modal-label">Description</span>
            <span class="task-modal-value">${escapeHTML(task.description || "N/A")}</span>
        </div>
        <div class="task-modal-detail">
            <span class="task-modal-label">Due Date</span>
            <span class="task-modal-value">${escapeHTML(formatDate(task.dueDate))}</span>
        </div>
        <div class="task-modal-detail">
            <span class="task-modal-label">Priority & Status</span>
            <div class="task-modal-badges">
                <span class="pill ${
                    ({ HIGH: "priority-high", MEDIUM: "priority-medium", LOW: "priority-low" })[task.priority] || ""
                }">${escapeHTML(formatPriority(task.priority))} priority</span>
                <span class="pill ${
                    ({ COMPLETED: "status-completed", IN_PROGRESS: "status-progress", PENDING: "status-pending" })[task.status] || ""
                }">${escapeHTML(formatStatus(task.status))}</span>
            </div>
        </div>`;
    openTaskModal();
}

$("lookupForm").addEventListener("submit", async (event) => {
    event.preventDefault();
    const id = $("lookupId").value.trim();

    if (!/^[1-9]\d*$/.test(id)) {
        showTaskNotFound(id || "—");
        return;
    }

    try {
        const result = await request(`${API}/getTask/${encodeURIComponent(id)}`);
        const task = result?.data ?? result;
        const taskId = getTaskId(task);

        if (!task || typeof task !== "object" ||
            taskId == null || String(taskId) !== id) {
            showTaskNotFound(id);
            return;
        }

        showTaskDetails(task);
    } catch (error) {
        if (error.status === 404 ||
            error.message.toLowerCase().includes("not found")) {
            showTaskNotFound(id);
        } else {
            showNotice(error.message, "error");
        }
    }
});

$("closeTaskModal").addEventListener("click", closeTaskModal);
$("modalDoneButton").addEventListener("click", closeTaskModal);

$("taskModal").addEventListener("click", (event) => {
    if (event.target === $("taskModal")) closeTaskModal();
});

document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && !$("taskModal").hidden) {
        closeTaskModal();
    }
});

$("cancelEdit").addEventListener("click", resetForm);
$("refreshButton").addEventListener("click", () => loadTasks(true));
$("searchInput").addEventListener("input", renderTasks);
$("statusFilter").addEventListener("change", renderTasks);
$("priorityFilter").addEventListener("change", renderTasks);

loadTasks();
