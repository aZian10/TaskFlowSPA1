import { apiRequest, buildQuery } from "./api.js";
import { getCurrentUser } from "./authService.js";
import { isAdmin } from "../utils/permissions.js";
import { TASK_STATUS } from "../utils/format.js";

function createSimpleId(prefix) {
  return `${prefix}-${Date.now()}`;
}

function getLoggedUser() {
  const user = getCurrentUser();

  if (!user) {
    throw new Error("Debes iniciar sesion para gestionar tareas.");
  }

  return user;
}

function userOwnsTask(user, task) {
  return task?.userId === user.id;
}

export async function getVisibleTasks() {
  const user = getLoggedUser();
  const query = isAdmin(user) ? "" : buildQuery({ userId: user.id });
  const tasks = await apiRequest(`/tasks${query}`);

  return tasks.sort((a, b) => String(b.createdAt).localeCompare(String(a.createdAt)));
}

export async function getTaskById(taskId) {
  const user = getLoggedUser();
  const task = await apiRequest(`/tasks/${taskId}`);

  if (!isAdmin(user) && !userOwnsTask(user, task)) {
    const error = new Error("No tienes permisos para gestionar esta tarea.");
    error.code = "FORBIDDEN";
    throw error;
  }

  return task;
}

export async function createTask(payload) {
  const user = getLoggedUser();
  const now = new Date().toISOString();
  const ownerId = isAdmin(user) && payload.userId ? payload.userId : user.id;

  return apiRequest("/tasks", {
    method: "POST",
    body: JSON.stringify({
      id: createSimpleId("task"),
      title: payload.title.trim(),
      description: payload.description.trim(),
      status: payload.status || TASK_STATUS.PENDING,
      dueDate: payload.dueDate || "",
      userId: ownerId,
      createdAt: now,
      updatedAt: now,
    }),
  });
}

export async function updateTask(taskId, payload) {
  const user = getLoggedUser();
  const currentTask = await getTaskById(taskId);
  const ownerId = isAdmin(user) && payload.userId ? payload.userId : currentTask.userId;

  return apiRequest(`/tasks/${taskId}`, {
    method: "PATCH",
    body: JSON.stringify({
      title: payload.title?.trim() ?? currentTask.title,
      description: payload.description?.trim() ?? currentTask.description,
      status: payload.status ?? currentTask.status,
      dueDate: payload.dueDate ?? currentTask.dueDate,
      userId: ownerId,
      updatedAt: new Date().toISOString(),
    }),
  });
}

export async function deleteTask(taskId) {
  await getTaskById(taskId);

  return apiRequest(`/tasks/${taskId}`, { method: "DELETE" });
}
