import { createTask, getTaskById, updateTask } from "../services/taskService.js";
import { getUsers } from "../services/userService.js";
import { dataError, formMessage, pageHeader } from "../components/ui.js";
import {
  TASK_STATUS,
  TASK_STATUS_LABELS,
  escapeHtml,
} from "../utils/format.js";
import { isAdmin } from "../utils/permissions.js";

function setMessage(message, type = "error") {
  const container = document.querySelector("[data-form-message]");

  if (container) {
    container.innerHTML = formMessage(message, type);
  }
}

function optionList(options, selectedValue) {
  return Object.entries(options)
    .map(([value, label]) => `<option value="${value}" ${selectedValue === value ? "selected" : ""}>${label}</option>`)
    .join("");
}

function renderOwnerSelect(users, selectedUserId) {
  if (!users.length) {
    return "";
  }

  return `
    <label class="grid gap-2 text-sm font-bold text-slate-700">
      Responsable
      <select name="userId" required class="border border-slate-300 bg-white px-4 py-3 text-slate-950 outline-none focus:border-sky-500">
        ${users.map((user) => `<option value="${escapeHtml(user.id)}" ${selectedUserId === user.id ? "selected" : ""}>${escapeHtml(user.name)} · ${escapeHtml(user.role)}</option>`).join("")}
      </select>
    </label>
  `;
}

export async function render({ params, user }) {
  const isEditing = Boolean(params.id);

  try {
    const task = isEditing
      ? await getTaskById(params.id)
      : {
        title: "",
        description: "",
        status: TASK_STATUS.PENDING,
        dueDate: "",
        userId: user.id,
      };
    const users = isAdmin(user) ? await getUsers() : [];

    return `
      ${pageHeader({
        eyebrow: isEditing ? "Edicion" : "Nueva tarea",
        title: isEditing ? "Editar tarea" : "Crear tarea",
        description: isEditing
          ? "Actualiza los datos de la tarea seleccionada sin salir del flujo SPA."
          : "Registra una tarea nueva con estado y fecha limite.",
        actions: '<a href="/tasks" data-link class="border border-slate-300 bg-white px-4 py-2 text-sm font-black text-slate-700 hover:bg-slate-100">Volver</a>',
      })}

      <section class="mt-8 max-w-3xl border border-slate-200 bg-white p-6">
        <form id="task-form" class="grid gap-5" data-task-id="${escapeHtml(params.id || "")}">
          <div data-form-message></div>

          <label class="grid gap-2 text-sm font-bold text-slate-700">
            Titulo
            <input name="title" type="text" required minlength="3" value="${escapeHtml(task.title)}" placeholder="Preparar entrega final" class="border border-slate-300 bg-white px-4 py-3 text-slate-950 outline-none focus:border-sky-500" />
          </label>

          <label class="grid gap-2 text-sm font-bold text-slate-700">
            Descripcion
            <textarea name="description" rows="5" required placeholder="Describe el alcance de la tarea" class="border border-slate-300 bg-white px-4 py-3 text-slate-950 outline-none focus:border-sky-500">${escapeHtml(task.description)}</textarea>
          </label>

          <label class="grid gap-2 text-sm font-bold text-slate-700">
            Estado
            <select name="status" class="border border-slate-300 bg-white px-4 py-3 text-slate-950 outline-none focus:border-sky-500">
              ${optionList(TASK_STATUS_LABELS, task.status)}
            </select>
          </label>

          <div class="grid gap-5 md:grid-cols-2">
            <label class="grid gap-2 text-sm font-bold text-slate-700">
              Fecha limite
              <input name="dueDate" type="date" value="${escapeHtml(task.dueDate || "")}" class="border border-slate-300 bg-white px-4 py-3 text-slate-950 outline-none focus:border-sky-500" />
            </label>
            ${renderOwnerSelect(users, task.userId)}
          </div>

          <div class="flex flex-col gap-3 pt-2 sm:flex-row">
            <button type="submit" class="bg-sky-700 px-5 py-3 text-sm font-black text-white hover:bg-sky-600">
              ${isEditing ? "Guardar cambios" : "Crear tarea"}
            </button>
            <a href="/tasks" data-link class="inline-flex justify-center border border-slate-300 bg-white px-5 py-3 text-sm font-black text-slate-700 hover:bg-slate-100">Cancelar</a>
          </div>
        </form>
      </section>
    `;
  } catch (error) {
    if (error.code === "FORBIDDEN") {
      return `
        ${pageHeader({
          eyebrow: "Acceso restringido",
          title: "No puedes editar esta tarea",
          description: "La tarea pertenece a otro usuario y tu rol no tiene permisos de administracion.",
          actions: '<a href="/tasks" data-link class="bg-slate-950 px-4 py-2 text-sm font-black text-white hover:bg-slate-800">Volver a tareas</a>',
        })}
      `;
    }

    return dataError(error);
  }
}

export function afterRender({ navigate }) {
  const form = document.querySelector("#task-form");

  if (!form) {
    return;
  }

  form.addEventListener("submit", async (event) => {
    event.preventDefault();
    const button = form.querySelector("button[type='submit']");
    const formData = new FormData(form);
    const taskId = form.dataset.taskId;
    const payload = {
      title: formData.get("title"),
      description: formData.get("description"),
      status: formData.get("status"),
      dueDate: formData.get("dueDate"),
      userId: formData.get("userId"),
    };

    button.disabled = true;
    button.textContent = "Guardando...";
    setMessage("");

    try {
      if (taskId) {
        await updateTask(taskId, payload);
      } else {
        await createTask(payload);
      }

      navigate("/tasks");
    } catch (error) {
      setMessage(error.message);
      button.disabled = false;
      button.textContent = taskId ? "Guardar cambios" : "Crear tarea";
    }
  });
}
