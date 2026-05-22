import { deleteCurrentAccount, updateCurrentUser } from "../services/authService.js";
import { formMessage, pageHeader } from "../components/ui.js";
import { escapeHtml, getFullName } from "../utils/format.js";

function setMessage(message, type = "error") {
  const container = document.querySelector("[data-form-message]");

  if (container) {
    container.innerHTML = formMessage(message, type);
  }
}

export function render({ user }) {
  return `
    ${pageHeader({
      eyebrow: "Cuenta",
      title: "Mi perfil",
      description: "Actualiza tus datos personales. La eliminacion de cuenta tambien borra tus tareas asociadas.",
    })}

    <section class="mt-8 grid gap-6 lg:grid-cols-[0.75fr_1.25fr]">
      <aside class="border border-slate-200 bg-white p-6">
        <p class="text-sm font-bold uppercase tracking-[0.18em] text-sky-700">Sesion activa</p>
        <h2 class="mt-3 text-2xl font-black text-slate-950">${escapeHtml(getFullName(user))}</h2>
        <p class="mt-2 text-sm text-slate-600">${escapeHtml(user.email)}</p>
        <p class="mt-4 inline-flex border border-slate-200 bg-slate-50 px-3 py-1 text-xs font-black text-slate-700">${escapeHtml(user.role)}</p>
      </aside>

      <section class="border border-slate-200 bg-white p-6">
        <form id="profile-form" class="grid gap-5">
          <div data-form-message></div>

          <label class="grid gap-2 text-sm font-bold text-slate-700">
            Nombre completo
            <input name="name" type="text" required minlength="3" value="${escapeHtml(user.name)}" class="border border-slate-300 bg-white px-4 py-3 text-slate-950 outline-none focus:border-sky-500" />
          </label>

          <label class="grid gap-2 text-sm font-bold text-slate-700">
            Correo
            <input name="email" type="email" required value="${escapeHtml(user.email)}" class="border border-slate-300 bg-white px-4 py-3 text-slate-950 outline-none focus:border-sky-500" />
          </label>

          <label class="grid gap-2 text-sm font-bold text-slate-700">
            Nueva contrasena
            <input name="password" type="password" minlength="6" placeholder="Deja este campo vacio para conservarla" class="border border-slate-300 bg-white px-4 py-3 text-slate-950 outline-none focus:border-sky-500" />
          </label>

          <div class="flex flex-col gap-3 pt-2 sm:flex-row">
            <button type="submit" class="bg-sky-700 px-5 py-3 text-sm font-black text-white hover:bg-sky-600">Guardar cambios</button>
            <button type="button" data-delete-account class="border border-rose-300 bg-white px-5 py-3 text-sm font-black text-rose-700 hover:bg-rose-50">Eliminar mi cuenta</button>
          </div>
        </form>
      </section>
    </section>
  `;
}

export function afterRender({ navigate }) {
  const form = document.querySelector("#profile-form");

  form.addEventListener("submit", async (event) => {
    event.preventDefault();
    const button = form.querySelector("button[type='submit']");
    const formData = new FormData(form);

    button.disabled = true;
    button.textContent = "Guardando...";
    setMessage("");

    try {
      await updateCurrentUser({
        name: formData.get("name"),
        email: formData.get("email"),
        password: formData.get("password"),
      });
      setMessage("Perfil actualizado correctamente.", "success");
    } catch (error) {
      setMessage(error.message);
    } finally {
      button.disabled = false;
      button.textContent = "Guardar cambios";
    }
  });

  document.querySelector("[data-delete-account]").addEventListener("click", async (event) => {
    const confirmed = window.confirm("Quieres eliminar tu cuenta y todas tus tareas?");

    if (!confirmed) {
      return;
    }

    event.currentTarget.disabled = true;
    event.currentTarget.textContent = "Eliminando...";

    try {
      await deleteCurrentAccount();
      navigate("/login", { replace: true });
    } catch (error) {
      setMessage(error.message);
      event.currentTarget.disabled = false;
      event.currentTarget.textContent = "Eliminar mi cuenta";
    }
  });
}
