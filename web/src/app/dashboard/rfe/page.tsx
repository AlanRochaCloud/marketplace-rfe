'use client';

import { useEffect, useState } from 'react';
import { myCommissions, rfeInbox, myRfeListings } from '@/lib/api';

export default function RfeDashboard() {
  const [listings, setListings] = useState<unknown[] | null>(null);
  const [inbox, setInbox] = useState<unknown[] | null>(null);
  const [commissions, setCommissions] = useState<unknown[] | null>(null);
  const [err, setErr] = useState<string | null>(null);

  useEffect(() => {
    Promise.all([myRfeListings(), rfeInbox(), myCommissions()])
      .then(([l, i, c]) => {
        setListings(l.items);
        setInbox(i.items);
        setCommissions(c.items);
      })
      .catch((e: unknown) => setErr(e instanceof Error ? e.message : 'Error'));
  }, []);

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-slate-900">Dashboard RFE</h1>
      <p className="text-sm text-slate-600">
        Sesión con usuario rol RFE. Aquí verás tus listados, bandeja de contactos y comisiones.
      </p>
      {err && <p className="text-sm text-red-600">{err}</p>}
      <section className="rounded-xl bg-white p-5 shadow-sm ring-1 ring-slate-200">
        <h2 className="font-semibold text-slate-900">Mis listados</h2>
        <pre className="mt-3 max-h-48 overflow-auto rounded bg-slate-900 p-3 text-xs text-slate-100">
          {listings ? JSON.stringify(listings, null, 2) : 'Cargando…'}
        </pre>
      </section>
      <section className="rounded-xl bg-white p-5 shadow-sm ring-1 ring-slate-200">
        <h2 className="font-semibold text-slate-900">Bandeja de contactos</h2>
        <pre className="mt-3 max-h-48 overflow-auto rounded bg-slate-900 p-3 text-xs text-slate-100">
          {inbox ? JSON.stringify(inbox, null, 2) : 'Cargando…'}
        </pre>
      </section>
      <section className="rounded-xl bg-white p-5 shadow-sm ring-1 ring-slate-200">
        <h2 className="font-semibold text-slate-900">Comisiones</h2>
        <pre className="mt-3 max-h-48 overflow-auto rounded bg-slate-900 p-3 text-xs text-slate-100">
          {commissions ? JSON.stringify(commissions, null, 2) : 'Cargando…'}
        </pre>
      </section>
    </div>
  );
}
