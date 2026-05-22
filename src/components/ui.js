import {
  TASK_STATUS,
  TASK_STATUS_LABELS,
  escapeHtml,
} from "../utils/format.js";

const STATUS_CLASS_NAMES = {
  [TASK_STATUS.PENDING]: "border-amber-200 bg-amber-50 text-amber-800",
  [TASK_STATUS.IN_PROGRESS]: "border-sky-200 bg-sky-50 text-sky-800",
  [TASK_STATUS.COMPLETED]: "border-emerald-200 bg-emerald-50 text-emerald-800",
};

export function pageHeader({ eyebrow, title, description, actions = "" }) {
  return `
    <section class="flex flex-col gap-5 border-b border-slate-200 pb-8 lg:flex-row lg:items-end lg:justify-between">
      <div>
        <p class="text-xs font-bold uppercase tracking-[0.22em] text-sky-700">${escapeHtml(eyebrow)}</p>
        <h1 class="mt-3 text-3xl font-black tracking-tight text-slate-950 sm:text-4xl">${escapeHtml(title)}</h1>
        <p class="mt-3 max-w-2xl text-sm leading-6 text-slate-600 sm:text-base">${escapeHtml(description)}</p>
      </div>
      ${actions ? `<div class="flex flex-wrap gap-3">${actions}</div>` : ""}
    </section>
  `;
}

export function statCard({ label, value, detail, tone = "sky" }) {
  const toneClasses = {
    sky: "border-sky-200 bg-sky-50 text-sky-900",
    emerald: "border-emerald-200 bg-emerald-50 text-emerald-900",
    amber: "border-amber-200 bg-amber-50 text-amber-900",
    rose: "border-rose-200 bg-rose-50 text-rose-900",
  };

  return `
    <article class="border ${toneClasses[tone]} p-5">
      <p class="text-sm font-semibold text-slate-600">${escapeHtml(label)}</p>
      <p class="mt-2 text-3xl font-black">${escapeHtml(value)}</p>
      ${detail ? `<p class="mt-2 text-sm text-slate-600">${escapeHtml(detail)}</p>` : ""}
    </article>
  `;
}

export function statusBadge(status) {
  return `
    <span class="inline-flex items-center border px-2.5 py-1 text-xs font-bold ${STATUS_CLASS_NAMES[status] || STATUS_CLASS_NAMES[TASK_STATUS.PENDING]}">
      ${escapeHtml(TASK_STATUS_LABELS[status] || status)}
    </span>
  `;
}

export function emptyState({ title, description, action = "" }) {
  return `
    <section class="border border-dashed border-slate-300 bg-white p-8 text-center">
      <h2 class="text-xl font-black text-slate-950">${escapeHtml(title)}</h2>
      <p class="mx-auto mt-3 max-w-lg text-sm leading-6 text-slate-600">${escapeHtml(description)}</p>
      ${action ? `<div class="mt-6">${action}</div>` : ""}
    </section>
  `;
}

export function dataError(error) {
  return `
    <section class="border border-rose-200 bg-rose-50 p-6">
      <p class="text-sm font-bold uppercase tracking-[0.18em] text-rose-700">Backend fake no disponible</p>
      <h1 class="mt-3 text-2xl font-black text-rose-950">No se pudieron cargar los datos</h1>
      <p class="mt-3 text-sm leading-6 text-rose-900">
        Revisa que json-server este activo en <code class="bg-white px-1 py-0.5">http://localhost:3001</code>.
        Puedes iniciarlo con <code class="bg-white px-1 py-0.5">npm run server</code>.
      </p>
      <p class="mt-3 text-xs text-rose-800">${escapeHtml(error.message)}</p>
    </section>
  `;
}

export function formMessage(message = "", type = "error") {
  if (!message) {
    return "";
  }

  const classes = type === "success"
    ? "border-emerald-200 bg-emerald-50 text-emerald-900"
    : "border-rose-200 bg-rose-50 text-rose-900";

  return `<p class="border px-4 py-3 text-sm font-semibold ${classes}">${escapeHtml(message)}</p>`;
}
