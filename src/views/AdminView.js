import { deleteUser, getUsers, updateUserRole } from "../services/userService.js";
import { dataError, pageHeader } from "../components/ui.js";
import { ROLES } from "../utils/permissions.js";
import { escapeHtml } from "../utils/format.js";

function roleOptions(selectedRole) {
  return Object.values(ROLES)
    .map((role) => `<option value="${role}" ${selectedRole === role ? "selected" : ""}>${role}</option>`)
    .join("");
}

function renderUserRow(user, currentUser) {
  const isSelf = user.id === currentUser.id;

  return `
    <tr class="border-t border-slate-200">
      <td class="px-4 py-3">
        <p class="font-black text-slate-950">${escapeHtml(user.name)}</p>
        <p class="text-xs text-slate-500">${escapeHtml(user.email)}</p>
      </td>
      <td class="px-4 py-3">
        <select data-role-user="${escapeHtml(user.id)}" ${isSelf ? "disabled" : ""} class="border border-slate-300 bg-white px-3 py-2 text-sm font-bold text-slate-700 disabled:bg-slate-100">
          ${roleOptions(user.role)}
        </select>
      </td>
      <td class="px-4 py-3 text-right">
        <button type="button" data-delete-user="${escapeHtml(user.id)}" ${isSelf ? "disabled" : ""} class="border border-rose-300 px-3 py-2 text-sm font-bold text-rose-700 hover:bg-rose-50 disabled:cursor-not-allowed disabled:border-slate-200 disabled:text-slate-400">Eliminar</button>
      </td>
    </tr>
  `;
}

export async function render({ user }) {
  try {
    const users = await getUsers();

    return `
      ${pageHeader({
        eyebrow: "Rol administrador",
        title: "Panel administrativo",
        description: "Gestiona usuarios y roles del sistema.",
      })}

      <section class="mt-8">
        <article class="border border-slate-200 bg-white">
          <div class="flex flex-col gap-3 border-b border-slate-200 px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
            <h2 class="text-xl font-black text-slate-950">Usuarios</h2>
            <a href="/tasks" data-link class="text-sm font-bold text-sky-700 hover:text-sky-600">Ver todas las tareas</a>
          </div>
          <div class="overflow-x-auto">
            <table class="min-w-full text-left text-sm">
              <thead class="bg-slate-50 text-xs font-black uppercase tracking-[0.16em] text-slate-500">
                <tr>
                  <th class="px-4 py-3">Cuenta</th>
                  <th class="px-4 py-3">Rol</th>
                  <th class="px-4 py-3 text-right">Acciones</th>
                </tr>
              </thead>
              <tbody>${users.map((item) => renderUserRow(item, user)).join("")}</tbody>
            </table>
          </div>
        </article>
      </section>
    `;
  } catch (error) {
    return dataError(error);
  }
}

export function afterRender({ navigate }) {
  document.querySelectorAll("[data-role-user]").forEach((select) => {
    select.addEventListener("change", async () => {
      select.disabled = true;

      try {
        await updateUserRole(select.dataset.roleUser, select.value);
        navigate("/admin", { replace: true });
      } catch (error) {
        window.alert(error.message);
        select.disabled = false;
      }
    });
  });

  document.querySelectorAll("[data-delete-user]").forEach((button) => {
    button.addEventListener("click", async () => {
      const confirmed = window.confirm("Quieres eliminar este usuario y sus tareas?");

      if (!confirmed) {
        return;
      }

      button.disabled = true;
      button.textContent = "Eliminando...";

      try {
        await deleteUser(button.dataset.deleteUser);
        navigate("/admin", { replace: true });
      } catch (error) {
        window.alert(error.message);
        button.disabled = false;
        button.textContent = "Eliminar";
      }
    });
  });
}
