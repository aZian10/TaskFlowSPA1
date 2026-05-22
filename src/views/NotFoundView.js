export function render() {
  return `
    <section class="flex min-h-screen items-center justify-center bg-slate-950 px-4 py-10 text-white">
      <div class="max-w-xl border border-white/10 bg-slate-900 p-8 text-center">
        <p class="text-xs font-bold uppercase tracking-[0.24em] text-amber-300">Error de navegacion</p>
        <h1 class="mt-4 text-6xl font-black tracking-tight">404</h1>
        <p class="mt-4 text-base leading-7 text-slate-300">La ruta que intentas abrir no existe dentro de TaskFlowSPA.</p>
        <div class="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
          <a href="/dashboard" data-link class="bg-sky-700 px-5 py-3 text-sm font-black text-white hover:bg-sky-600">Ir al dashboard</a>
          <a href="/login" data-link class="border border-white/20 px-5 py-3 text-sm font-black text-white hover:bg-white/10">Volver al login</a>
        </div>
      </div>
    </section>
  `;
}

export function renderAccessDenied() {
  return `
    <section class="border border-amber-200 bg-amber-50 p-8">
      <p class="text-sm font-bold uppercase tracking-[0.2em] text-amber-700">Acceso restringido</p>
      <h1 class="mt-3 text-3xl font-black text-amber-950">No tienes permisos para esta ruta</h1>
      <p class="mt-3 max-w-2xl text-sm leading-6 text-amber-900">Esta vista esta reservada para usuarios con rol ADMIN.</p>
      <a href="/dashboard" data-link class="mt-6 inline-flex bg-amber-700 px-4 py-2 text-sm font-bold text-white hover:bg-amber-600">Volver al dashboard</a>
    </section>
  `;
}
