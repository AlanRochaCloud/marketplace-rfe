import Link from 'next/link';

export default function HomePage() {
  return (
    <div className="space-y-8">
      <section className="rounded-2xl bg-white p-8 shadow-sm ring-1 ring-slate-200">
        <h1 className="text-3xl font-bold tracking-tight text-slate-900">
          Marketplace B2B para espacio en RFE
        </h1>
        <p className="mt-3 max-w-2xl text-slate-600">
          Directorio y contacto inicial entre importadores y operadores de Recintos Fiscalizados
          Estratégicos. Esta base de código implementa el MVP (Fase 1): búsqueda, mapa estático
          alimentado por datos semilla, formulario de contacto y registro manual de comisiones.
        </p>
        <div className="mt-6 flex flex-wrap gap-3">
          <Link
            href="/buscar"
            className="rounded-lg bg-brand-600 px-4 py-2 text-sm font-medium text-white hover:bg-brand-800"
          >
            Buscar RFE
          </Link>
          <Link
            href="/map"
            className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-medium text-slate-800 hover:bg-slate-100"
          >
            Ver mapa de ocupación
          </Link>
        </div>
      </section>
      <section className="grid gap-4 md:grid-cols-3">
        {[
          {
            t: 'Cumplimiento',
            d: 'Anexo 24, IMMEX y reformas recientes requieren diseño legal antes de producción.',
          },
          {
            t: 'Integraciones',
            d: 'SAT, DOF y directorios se documentan en docs/INTEGRACIONES.md con alternativas.',
          },
          {
            t: 'Siguiente paso',
            d: 'Levanta Postgres con Docker y ejecuta migraciones del backend (README).',
          },
        ].map((c) => (
          <div key={c.t} className="rounded-xl bg-white p-5 shadow-sm ring-1 ring-slate-200">
            <h2 className="font-semibold text-slate-900">{c.t}</h2>
            <p className="mt-2 text-sm text-slate-600">{c.d}</p>
          </div>
        ))}
      </section>
    </div>
  );
}
