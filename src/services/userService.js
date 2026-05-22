import { apiRequest } from "./api.js";
import { getCurrentUser, logout } from "./authService.js";
import { isAdmin } from "../utils/permissions.js";
import { setStoredItem } from "../utils/storage.js";

function checkAdmin() {
  if (!isAdmin(getCurrentUser())) {
    throw new Error("Solo un administrador puede realizar esta accion.");
  }
}

function syncSessionIfNeeded(user) {
  const currentUser = getCurrentUser();

  if (currentUser?.id === user.id) {
    const { password, ...safeUser } = user;
    logout();
    setStoredItem("session", { user: safeUser, createdAt: new Date().toISOString() });
  }
}

export async function getUsers() {
  checkAdmin();
  const users = await apiRequest("/users");
  return users.sort((a, b) => a.name.localeCompare(b.name));
}

export async function updateUserRole(userId, role) {
  checkAdmin();
  const updatedUser = await apiRequest(`/users/${userId}`, {
    method: "PATCH",
    body: JSON.stringify({
      role,
      updatedAt: new Date().toISOString(),
    }),
  });

  syncSessionIfNeeded(updatedUser);
  return updatedUser;
}

export async function deleteUser(userId) {
  checkAdmin();
  const currentUser = getCurrentUser();

  if (currentUser.id === userId) {
    throw new Error("Usa Mi perfil para eliminar tu propia cuenta.");
  }

  const tasks = await apiRequest(`/tasks?userId=${encodeURIComponent(userId)}`);
  await Promise.all(tasks.map((task) => apiRequest(`/tasks/${task.id}`, { method: "DELETE" })));

  return apiRequest(`/users/${userId}`, { method: "DELETE" });
}
