import { getVisibleTasks } from "../services/taskService.js";
import { getUsers } from "../services/userService.js";
import { dataError, emptyState, pageHeader, statCard, statusBadge } from "../components/ui.js";
import { TASK_STATUS, escapeHtml, formatDate, getFirstName, isTaskOverdue, sortTasksByUrgency } from "../utils/format.js";
import { isAdmin } from "../utils/permissions.js";

function countByStatus(tasks, status) {
  return tasks.filter((task) => task.status === status).length;
}

function renderRecentTask(task, owner) {
  return `
    <article class="border border-slate-200 bg-white p-5">
      <div class="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <div class="flex flex-wrap gap-2">${statusBadge(task.status)}</div>
          <h3 class="mt-3 text-lg font-black text-slate-950">${escapeHtml(task.title)}</h3>
          <p class="mt-2 max-w-2xl text-sm leading-6 text-slate-600">${escapeHtml(task.description)}</p>
          <p class="mt-3 text-xs font-bold text-slate-500">Fecha limite: ${escapeHtml(formatDate(task.dueDate))}${owner ? ` · Responsable: ${escapeHtml(owner.name)}` : ""}</p>
        </div>
        <a href="/tasks/${task.id}/edit" data-link class="border border-slate-300 px-3 py-2 text-sm font-bold text-slate-700 hover:bg-slate-100">Editar</a>
      </div>
    </article>
  `;
}

export async function render({ user }) {
  try {
    const tasks = await getVisibleTasks();
    const users = isAdmin(user) ? await getUsers() : [];
    const overdueTasks = tasks.filter(isTaskOverdue).length;
    const recentTasks = sortTasksByUrgency(tasks).slice(0, 4);

    const ownerById = Object.fromEntries(users.map((owner) => [owner.id, owner]));

    return `
      ${pageHeader({
        eyebrow: isAdmin(user) ? "Vista global" : "Resumen personal",
        title: `Hola, ${getFirstName(user)}`,
        description: isAdmin(user)
          ? "Revisa las tareas del sistema y la gestion basica de usuarios."
          : "Revisa el estado de tus tareas.",
        actions: `
          <a href="/tasks/new" data-link class="bg-sky-700 px-4 py-2 text-sm font-black text-white hover:bg-sky-600">Nueva tarea</a>
          <a href="/tasks" data-link class="border border-slate-300 bg-white px-4 py-2 text-sm font-black text-slate-700 hover:bg-slate-100">Ver tareas</a>
        `,
      })}

      <section class="mt-8 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        ${statCard({ label: "Total tareas", value: String(tasks.length), detail: isAdmin(user) ? "Todas las tareas" : "Tareas propias", tone: "sky" })}
        ${statCard({ label: "En progreso", value: String(countByStatus(tasks, TASK_STATUS.IN_PROGRESS)), detail: "Trabajo activo", tone: "amber" })}
        ${statCard({ label: "Completadas", value: String(countByStatus(tasks, TASK_STATUS.COMPLETED)), detail: "Tareas cerradas", tone: "emerald" })}
        ${statCard({ label: "Vencidas", value: String(overdueTasks), detail: "Pendientes fuera de fecha", tone: overdueTasks > 0 ? "rose" : "emerald" })}
      </section>

      <section class="mt-8 grid gap-6 xl:grid-cols-[1.2fr_0.8fr]">
        <div>
          <div class="mb-4 flex items-center justify-between gap-3">
            <h2 class="text-xl font-black text-slate-950">Siguientes tareas</h2>
            <a href="/tasks" data-link class="text-sm font-bold text-sky-700 hover:text-sky-600">Abrir listado</a>
          </div>
          <div class="grid gap-4">
            ${recentTasks.length
              ? recentTasks.map((task) => renderRecentTask(task, ownerById[task.userId])).join("")
              : emptyState({
                title: "No hay tareas todavia",
                description: "Crea una tarea para empezar a alimentar el dashboard.",
                action: '<a href="/tasks/new" data-link class="inline-flex bg-sky-700 px-4 py-2 text-sm font-black text-white hover:bg-sky-600">Crear tarea</a>',
              })}
          </div>
        </div>

        <aside class="border border-slate-200 bg-white p-6">
          <h2 class="text-xl font-black text-slate-950">Accesos rapidos</h2>
          <div class="mt-5 grid gap-3">
            <a href="/tasks/new" data-link class="border border-slate-200 px-4 py-3 text-sm font-bold text-slate-700 hover:bg-slate-50">Crear nueva tarea</a>
            <a href="/profile" data-link class="border border-slate-200 px-4 py-3 text-sm font-bold text-slate-700 hover:bg-slate-50">Editar mi perfil</a>
            ${isAdmin(user) ? '<a href="/admin" data-link class="border border-slate-200 px-4 py-3 text-sm font-bold text-slate-700 hover:bg-slate-50">Administrar usuarios</a>' : ""}
          </div>
          ${isAdmin(user) ? `
            <div class="mt-6 border-t border-slate-200 pt-5">
              <p class="text-sm font-semibold text-slate-600">Usuarios registrados</p>
              <p class="mt-2 text-3xl font-black text-slate-950">${users.length}</p>
            </div>
          ` : ""}
        </aside>
      </section>
    `;
  } catch (error) {
    return dataError(error);
  }
}
