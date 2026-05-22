import { login } from "../services/authService.js";
import { formMessage } from "../components/ui.js";
import { escapeHtml } from "../utils/format.js";

function setMessage(message, type = "error") {
  const container = document.querySelector("[data-form-message]");

  if (container) {
    container.innerHTML = formMessage(message, type);
  }
}

function safeRedirectPath(path) {
  if (!path?.startsWith("/") || path.startsWith("//")) {
    return "/dashboard";
  }

  return path;
}

export function render({ query }) {
  const redirect = safeRedirectPath(query.redirect || "/dashboard");

  return `
    <section class="grid min-h-screen bg-slate-950 lg:grid-cols-[0.92fr_1.08fr]">
      <aside class="hidden border-r border-white/10 bg-slate-900 px-10 py-12 lg:flex lg:flex-col lg:justify-between">
        <a href="/login" data-link class="text-2xl font-black tracking-tight text-white">TaskFlowSPA</a>
        <div>
          <p class="text-xs font-bold uppercase tracking-[0.24em] text-emerald-300">Productividad clara</p>
          <h1 class="mt-4 max-w-xl text-5xl font-black leading-tight tracking-tight text-white">Gestion de tareas para equipos que necesitan claridad diaria.</h1>
          <p class="mt-5 max-w-lg text-base leading-7 text-slate-300">Entra a tu espacio de trabajo, revisa prioridades y mantiene tu flujo organizado.</p>
        </div>
        <div class="grid gap-3 text-sm text-slate-300">
          <p><span class="font-bold text-white">Admin:</span> admin@taskflow.local / admin123</p>
          <p><span class="font-bold text-white">Usuario:</span> ana@taskflow.local / user123</p>
        </div>
      </aside>

      <section class="flex min-h-screen items-center justify-center px-4 py-10 sm:px-6">
        <div class="w-full max-w-lg bg-white p-6 text-slate-900 shadow-2xl shadow-black/30 sm:p-8">
          <div class="flex items-center justify-between gap-4">
            <div>
              <p class="text-xs font-bold uppercase tracking-[0.22em] text-sky-700">Inicio de sesion</p>
              <h2 class="mt-2 text-3xl font-black tracking-tight text-slate-950">Entrar a TaskFlow</h2>
            </div>
          </div>

          <div class="mt-6 grid gap-3 sm:grid-cols-2">
            <button type="button" data-demo-login="admin" class="border border-slate-300 bg-slate-50 px-3 py-2 text-sm font-bold text-slate-700 hover:bg-slate-100">Usar admin</button>
            <button type="button" data-demo-login="user" class="border border-slate-300 bg-slate-50 px-3 py-2 text-sm font-bold text-slate-700 hover:bg-slate-100">Usar usuario</button>
          </div>

          <form id="login-form" class="mt-6 grid gap-5" data-redirect="${escapeHtml(redirect)}">
            <div data-form-message></div>

            <label class="grid gap-2 text-sm font-bold text-slate-700">
              Correo
              <input name="email" type="email" autocomplete="email" required placeholder="usuario@taskflow.local" class="border border-slate-300 bg-white px-4 py-3 text-slate-950 outline-none focus:border-sky-500" />
            </label>

            <label class="grid gap-2 text-sm font-bold text-slate-700">
              Contrasena
              <input name="password" type="password" autocomplete="current-password" required placeholder="Ingresa tu contrasena" class="border border-slate-300 bg-white px-4 py-3 text-slate-950 outline-none focus:border-sky-500" />
            </label>

            <button type="submit" class="bg-sky-700 px-5 py-3 text-sm font-black text-white hover:bg-sky-600">
              Entrar al dashboard
            </button>
          </form>
        </div>
      </section>
    </section>
  `;
}

export function afterRender({ navigate }) {
  const form = document.querySelector("#login-form");
  const demos = {
    admin: { email: "admin@taskflow.local", password: "admin123" },
    user: { email: "ana@taskflow.local", password: "user123" },
  };

  document.querySelectorAll("[data-demo-login]").forEach((button) => {
    button.addEventListener("click", () => {
      const credentials = demos[button.dataset.demoLogin];
      form.elements.email.value = credentials.email;
      form.elements.password.value = credentials.password;
      form.elements.password.focus();
    });
  });

  form.addEventListener("submit", async (event) => {
    event.preventDefault();
    const button = form.querySelector("button[type='submit']");
    const redirect = safeRedirectPath(form.dataset.redirect || "/dashboard");
    const formData = new FormData(form);

    button.disabled = true;
    button.textContent = "Validando...";
    setMessage("");

    try {
      await login({
        email: formData.get("email"),
        password: formData.get("password"),
      });
      navigate(redirect, { replace: true });
    } catch (error) {
      setMessage(error.message);
    } finally {
      button.disabled = false;
      button.textContent = "Entrar al dashboard";
    }
  });
}
