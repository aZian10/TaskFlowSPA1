export const TASK_STATUS = {
  PENDING: "pending",
  IN_PROGRESS: "in_progress",
  COMPLETED: "completed",
};

export const TASK_STATUS_LABELS = {
  [TASK_STATUS.PENDING]: "Pendiente",
  [TASK_STATUS.IN_PROGRESS]: "En progreso",
  [TASK_STATUS.COMPLETED]: "Completada",
};

export function escapeHtml(value = "") {
  return String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
}

export function normalizeEmail(email = "") {
  return email.trim().toLowerCase();
}

export function getFullName(user) {
  return user?.name?.trim() || "Usuario";
}

export function getFirstName(user) {
  return getFullName(user).split(" ")[0];
}

export function formatDate(dateValue) {
  if (!dateValue) {
    return "Sin fecha";
  }

  const date = new Date(`${dateValue}T00:00:00`);

  if (Number.isNaN(date.getTime())) {
    return "Sin fecha";
  }

  return new Intl.DateTimeFormat("es-CO", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  }).format(date);
}

export function todayISO() {
  return new Date().toISOString().slice(0, 10);
}

export function isTaskOverdue(task) {
  if (!task?.dueDate || task.status === TASK_STATUS.COMPLETED) {
    return false;
  }

  return task.dueDate < todayISO();
}

export function sortTasksByUrgency(tasks) {
  return [...tasks].sort((a, b) => {
    if (a.status === TASK_STATUS.COMPLETED && b.status !== TASK_STATUS.COMPLETED) {
      return 1;
    }

    if (b.status === TASK_STATUS.COMPLETED && a.status !== TASK_STATUS.COMPLETED) {
      return -1;
    }

    return String(a.dueDate || "9999-12-31").localeCompare(String(b.dueDate || "9999-12-31"));
  });
}
