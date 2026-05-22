import { appLayout, publicLayout } from "../components/layout.js";
import { logout, getCurrentUser } from "../services/authService.js";
import { isAdmin } from "../utils/permissions.js";
import { escapeHtml } from "../utils/format.js";
import * as LoginView from "../views/LoginView.js";
import * as DashboardView from "../views/DashboardView.js";
import * as TasksView from "../views/TasksView.js";
import * as TaskFormView from "../views/TaskFormView.js";
import * as ProfileView from "../views/ProfileView.js";
import * as AdminView from "../views/AdminView.js";
import * as NotFoundView from "../views/NotFoundView.js";

const routes = [
  { path: "/", redirect: "/dashboard" },
  { path: "/login", title: "Login | TaskFlowSPA", view: LoginView, layout: "public", guestOnly: true },
  { path: "/dashboard", title: "Dashboard | TaskFlowSPA", view: DashboardView, private: true },
  { path: "/tasks", title: "Mis tareas | TaskFlowSPA", view: TasksView, private: true },
  { path: "/tasks/new", title: "Formulario de tarea | TaskFlowSPA", view: TaskFormView, private: true },
  { path: "/task/new", redirect: "/tasks/new" },
  { path: "/tasks/:id/edit", title: "Editar tarea | TaskFlowSPA", view: TaskFormView, private: true },
  { path: "/profile", title: "Mi perfil | TaskFlowSPA", view: ProfileView, private: true },
  { path: "/admin", title: "Administracion | TaskFlowSPA", view: AdminView, private: true, roles: ["ADMIN"] },
  { path: "/404", title: "404 | TaskFlowSPA", view: NotFoundView },
];

function getParams(routePath, currentPath) {
  const routeParts = routePath.split("/");
  const pathParts = currentPath.split("/");
  const params = {};

  routeParts.forEach((part, index) => {
    if (part.startsWith(":")) {
      params[part.replace(":", "")] = decodeURIComponent(pathParts[index]);
    }
  });

  return params;
}

function routeMatches(routePath, currentPath) {
  const routeParts = routePath.split("/");
  const pathParts = currentPath.split("/");

  if (routeParts.length !== pathParts.length) {
    return false;
  }

  return routeParts.every((part, index) => part.startsWith(":") || part === pathParts[index]);
}

function findRoute(pathname) {
  for (const route of routes) {
    if (routeMatches(route.path, pathname)) {
      return { route, params: getParams(route.path, pathname) };
    }
  }

  return {
    route: { title: "404 | TaskFlowSPA", view: NotFoundView },
    params: {},
  };
}

function parseQuery() {
  return Object.fromEntries(new URLSearchParams(window.location.search));
}

function canEnterRoute(route, user) {
  if (!route.private) {
    return true;
  }

  if (!user) {
    return false;
  }

  if (route.roles?.includes("ADMIN")) {
    return isAdmin(user);
  }

  return true;
}

export function navigateTo(url, options = {}) {
  if (options.replace) {
    window.history.replaceState({}, "", url);
  } else {
    window.history.pushState({}, "", url);
  }

  renderRoute();
}

function renderLoading() {
  const app = document.querySelector("#app");
  app.innerHTML = `
    <main class="flex min-h-screen items-center justify-center bg-slate-50 px-6">
      <p class="border border-slate-200 bg-white px-5 py-4 text-sm font-bold text-slate-700">Cargando TaskFlowSPA...</p>
    </main>
  `;
}

function renderAccessDenied(user, activePath) {
  const content = NotFoundView.renderAccessDenied();
  document.title = "Acceso restringido | TaskFlowSPA";
  document.querySelector("#app").innerHTML = appLayout({ user, activePath, content });
  bindLayoutEvents();
}

function renderError(error, user, activePath) {
  const content = `
    <section class="border border-rose-200 bg-rose-50 p-8">
      <p class="text-sm font-bold uppercase tracking-[0.2em] text-rose-700">Error inesperado</p>
      <h1 class="mt-3 text-3xl font-black text-rose-950">Algo fallo al renderizar la vista</h1>
      <p class="mt-3 max-w-2xl text-sm leading-6 text-rose-900">${escapeHtml(error.message)}</p>
      <a href="/dashboard" data-link class="mt-6 inline-flex bg-rose-700 px-4 py-2 text-sm font-bold text-white hover:bg-rose-600">Volver al dashboard</a>
    </section>
  `;

  document.title = "Error | TaskFlowSPA";
  document.querySelector("#app").innerHTML = user
    ? appLayout({ user, activePath, content })
    : publicLayout(content);
  bindLayoutEvents();
}

function bindLayoutEvents() {
  document.querySelector("[data-logout]")?.addEventListener("click", () => {
    logout();
    navigateTo("/login", { replace: true });
  });
}

export async function renderRoute() {
  const app = document.querySelector("#app");
  const pathname = window.location.pathname;
  const { route, params } = findRoute(pathname);
  const user = getCurrentUser();

  if (route.redirect) {
    const target = route.redirect === "/dashboard" && !user ? "/login" : route.redirect;
    navigateTo(target, { replace: true });
    return;
  }

  if (route.private && !user) {
    navigateTo(`/login?redirect=${encodeURIComponent(pathname + window.location.search)}`, { replace: true });
    return;
  }

  if (route.guestOnly && user) {
    navigateTo("/dashboard", { replace: true });
    return;
  }

  if (!canEnterRoute(route, user)) {
    renderAccessDenied(user, pathname);
    return;
  }

  renderLoading();

  try {
    const context = {
      params,
      query: parseQuery(),
      navigate: navigateTo,
      user: getCurrentUser(),
    };
    const content = await route.view.render(context);

    document.title = route.title || "TaskFlowSPA";
    const activeUser = getCurrentUser();
    app.innerHTML = route.layout === "public" || !activeUser
      ? publicLayout(content)
      : appLayout({ user: activeUser, activePath: pathname, content });

    bindLayoutEvents();
    route.view.afterRender?.(context);
  } catch (error) {
    console.error(error);
    renderError(error, getCurrentUser(), pathname);
  }
}

export function initRouter() {
  document.addEventListener("click", (event) => {
    const link = event.target.closest("a[data-link]");

    if (!link) {
      return;
    }

    const href = link.getAttribute("href");

    if (!href || href.startsWith("http") || link.target === "_blank") {
      return;
    }

    event.preventDefault();
    navigateTo(href);
  });

  window.addEventListener("popstate", renderRoute);
  renderRoute();
}
