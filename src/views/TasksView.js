import { deleteTask, getVisibleTasks, updateTask } from "../services/taskService.js";
import { getUsers } from "../services/userService.js";
import { dataError, emptyState, pageHeader, statusBadge } from "../components/ui.js";
import {
  TASK_STATUS,
  TASK_STATUS_LABELS,
  escapeHtml,
  formatDate,
  isTaskOverdue,
  sortTasksByUrgency,
} from "../utils/format.js";
import { isAdmin } from "../utils/permissions.js";

function renderStatusOptions(selectedStatus) {
  return Object.entries(TASK_STATUS_LABELS)
    .map(([value, label]) => `<option value="${value}" ${selectedStatus === value ? "selected" : ""}>${label}</option>`)
    .join("");
}

function renderTaskCard(task, owner, adminUser) {
  const overdue = isTaskOverdue(task);

  return `
    <article class="border border-slate-200 bg-white p-5 ${overdue ? "border-l-4 border-l-rose-500" : ""}">
      <div class="flex flex-col gap-5 xl:flex-row xl:items-start xl:justify-between">
        <div class="min-w-0">
          <div class="flex flex-wrap gap-2">
            ${statusBadge(task.status)}
            ${overdue ? '<span class="inline-flex items-center border border-rose-200 bg-rose-50 px-2.5 py-1 text-xs font-bold text-rose-800">Vencida</span>' : ""}
          </div>
          <h2 class="mt-3 text-xl font-black text-slate-950">${escapeHtml(task.title)}</h2>
          <p class="mt-2 max-w-3xl text-sm leading-6 text-slate-600">${escapeHtml(task.description)}</p>
          <p class="mt-3 text-xs font-bold text-slate-500">
            Fecha limite: ${escapeHtml(formatDate(task.dueDate))}
            ${adminUser && owner ? ` · Responsable: ${escapeHtml(owner.name)}` : ""}
          </p>
        </div>

        <div class="flex flex-col gap-3 sm:flex-row xl:flex-col">
          <select data-task-status="${escapeHtml(task.id)}" class="border border-slate-300 bg-white px-3 py-2 text-sm font-bold text-slate-700 outline-none focus:border-sky-500">
            ${renderStatusOptions(task.status)}
          </select>
          <div class="flex gap-2">
            <a href="/tasks/${task.id}/edit" data-link class="border border-slate-300 px-3 py-2 text-sm font-bold text-slate-700 hover:bg-slate-100">Editar</a>
            <button type="button" data-delete-task="${escapeHtml(task.id)}" class="border border-rose-300 px-3 py-2 text-sm font-bold text-rose-700 hover:bg-rose-50">Eliminar</button>
          </div>
        </div>
      </div>
    </article>
  `;
}

export async function render({ user }) {
  try {
    const tasks = await getVisibleTasks();
    const users = isAdmin(user) ? await getUsers() : [];
    const ownerById = Object.fromEntries(users.map((owner) => [owner.id, owner]));
    const orderedTasks = sortTasksByUrgency(tasks);

    return `
      ${pageHeader({
        eyebrow: isAdmin(user) ? "Gestion global" : "CRUD personal",
        title: isAdmin(user) ? "Todas las tareas" : "Mis tareas",
        description: isAdmin(user)
          ? "Consulta, edita y elimina tareas del sistema."
          : "Crea, edita y elimina solo las tareas asociadas a tu cuenta.",
        actions: '<a href="/tasks/new" data-link class="bg-sky-700 px-4 py-2 text-sm font-black text-white hover:bg-sky-600">Crear tarea</a>',
      })}

      <div class="mt-6 grid gap-4" data-tasks-list>
        ${orderedTasks.length
          ? orderedTasks.map((task) => renderTaskCard(task, ownerById[task.userId], isAdmin(user))).join("")
          : emptyState({
            title: "No hay tareas todavia",
            description: "Crea una nueva tarea para empezar.",
            action: '<a href="/tasks/new" data-link class="inline-flex bg-sky-700 px-4 py-2 text-sm font-black text-white hover:bg-sky-600">Crear tarea</a>',
          })}
      </div>
    `;
  } catch (error) {
    return dataError(error);
  }
}

export function afterRender({ navigate }) {
  document.querySelectorAll("[data-delete-task]").forEach((button) => {
    button.addEventListener("click", async () => {
      const confirmed = window.confirm("Quieres eliminar esta tarea?");

      if (!confirmed) {
        return;
      }

      button.disabled = true;
      button.textContent = "Eliminando...";

      try {
        await deleteTask(button.dataset.deleteTask);
        navigate(`${window.location.pathname}${window.location.search}`, { replace: true });
      } catch (error) {
        window.alert(error.message);
        button.disabled = false;
        button.textContent = "Eliminar";
      }
    });
  });

  document.querySelectorAll("[data-task-status]").forEach((select) => {
    select.addEventListener("change", async () => {
      select.disabled = true;

      try {
        await updateTask(select.dataset.taskStatus, { status: select.value });
        navigate(`${window.location.pathname}${window.location.search}`, { replace: true });
      } catch (error) {
        window.alert(error.message);
        select.disabled = false;
      }
    });
  });
}
