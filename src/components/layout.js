import { getFullName, escapeHtml } from "../utils/format.js";
import { isAdmin } from "../utils/permissions.js";

function navLink({ href, label }, activePath) {
  const isActive = activePath === href || (href !== "/dashboard" && activePath.startsWith(href));
  const className = isActive
    ? "bg-slate-950 text-white"
    : "text-slate-600 hover:bg-slate-100 hover:text-slate-950";

  return `
    <a href="${href}" data-link class="inline-flex items-center px-3 py-2 text-sm font-bold ${className}">
      ${escapeHtml(label)}
    </a>
  `;
}

export function appLayout({ user, activePath, content }) {
  const links = [
    { href: "/dashboard", label: "Dashboard" },
    { href: "/tasks", label: "Mis tareas" },
    { href: "/profile", label: "Mi perfil" },
  ];

  if (isAdmin(user)) {
    links.push({ href: "/admin", label: "Admin" });
  }

  return `
    <div class="min-h-screen bg-slate-50">
      <header class="sticky top-0 z-20 border-b border-slate-200 bg-white/95 backdrop-blur">
        <div class="mx-auto flex max-w-7xl flex-col gap-4 px-4 py-4 sm:px-6 lg:flex-row lg:items-center lg:justify-between">
          <div class="flex items-center justify-between gap-4">
            <a href="/dashboard" data-link class="text-xl font-black tracking-tight text-slate-950">TaskFlowSPA</a>
            <span class="border border-slate-200 bg-slate-50 px-3 py-1 text-xs font-bold text-slate-600">${escapeHtml(user.role)}</span>
          </div>
          <nav class="flex flex-wrap items-center gap-2">
            ${links.map((link) => navLink(link, activePath)).join("")}
          </nav>
          <div class="flex items-center gap-3">
            <div class="min-w-0">
              <p class="truncate text-sm font-black text-slate-950">${escapeHtml(getFullName(user))}</p>
              <p class="truncate text-xs text-slate-500">${escapeHtml(user.email)}</p>
            </div>
            <button type="button" data-logout class="border border-slate-300 bg-white px-3 py-2 text-sm font-bold text-slate-700 hover:bg-slate-100">
              Salir
            </button>
          </div>
        </div>
      </header>
      <main class="mx-auto w-full max-w-7xl px-4 py-8 sm:px-6">
        ${content}
      </main>
    </div>
  `;
}

export function publicLayout(content) {
  return `
    <main class="min-h-screen bg-slate-950 text-white">
      ${content}
    </main>
  `;
}
