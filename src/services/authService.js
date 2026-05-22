import { apiRequest, buildQuery } from "./api.js";
import { normalizeEmail } from "../utils/format.js";
import { removeStoredItem, getStoredItem, setStoredItem } from "../utils/storage.js";

const SESSION_KEY = "session";

function sanitizeUser(user) {
  if (!user) {
    return null;
  }

  const { password, ...safeUser } = user;
  return safeUser;
}

function saveSession(user) {
  setStoredItem(SESSION_KEY, {
    user: sanitizeUser(user),
    createdAt: new Date().toISOString(),
  });
}

export function getSession() {
  return getStoredItem(SESSION_KEY);
}

export function getCurrentUser() {
  return getSession()?.user || null;
}

export function logout() {
  removeStoredItem(SESSION_KEY);
}

export async function login({ email, password }) {
  const normalizedEmail = normalizeEmail(email);
  const users = await apiRequest(`/users${buildQuery({ email: normalizedEmail })}`);
  const user = users[0];

  if (!user || user.password !== password) {
    throw new Error("Correo o contrasena incorrectos.");
  }

  saveSession(user);
  return sanitizeUser(user);
}

export async function updateCurrentUser(payload) {
  const currentUser = getCurrentUser();

  if (!currentUser) {
    throw new Error("Debes iniciar sesion para actualizar tu perfil.");
  }

  const normalizedEmail = normalizeEmail(payload.email);
  const usersWithEmail = await apiRequest(`/users${buildQuery({ email: normalizedEmail })}`);
  const emailIsTaken = usersWithEmail.some((user) => user.id !== currentUser.id);

  if (emailIsTaken) {
    throw new Error("Otro usuario ya esta usando este correo.");
  }

  const body = {
    name: payload.name.trim(),
    email: normalizedEmail,
    updatedAt: new Date().toISOString(),
  };

  if (payload.password?.trim()) {
    body.password = payload.password.trim();
  }

  const updatedUser = await apiRequest(`/users/${currentUser.id}`, {
    method: "PATCH",
    body: JSON.stringify(body),
  });

  saveSession(updatedUser);
  return sanitizeUser(updatedUser);
}

export async function deleteCurrentAccount() {
  const currentUser = getCurrentUser();

  if (!currentUser) {
    throw new Error("No existe una sesion activa.");
  }

  const tasks = await apiRequest(`/tasks${buildQuery({ userId: currentUser.id })}`);

  await Promise.all(tasks.map((task) => apiRequest(`/tasks/${task.id}`, { method: "DELETE" })));
  await apiRequest(`/users/${currentUser.id}`, { method: "DELETE" });
  logout();
}
