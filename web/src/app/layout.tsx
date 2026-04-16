import type { Metadata } from 'next';
import type { ReactNode } from 'react';
import './globals.css';
import Link from 'next/link';

export const metadata: Metadata = {
  title: 'Marketplace RFE México',
  description: 'Conecta importadores con Recintos Fiscalizados Estratégicos (MVP).',
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="es">
      <body>
        <header className="border-b border-slate-200 bg-white">
          <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-4 py-3">
            <Link href="/" className="text-lg font-semibold text-brand-800">
              Marketplace RFE
            </Link>
            <nav className="flex flex-wrap gap-4 text-sm text-slate-600">
              <Link href="/buscar" className="hover:text-brand-600">
                Buscar RFE
              </Link>
              <Link href="/map" className="hover:text-brand-600">
                Mapa
              </Link>
              <Link href="/dashboard/importador" className="hover:text-brand-600">
                Importador
              </Link>
              <Link href="/dashboard/rfe" className="hover:text-brand-600">
                RFE
              </Link>
              <Link href="/login" className="hover:text-brand-600">
                Entrar
              </Link>
            </nav>
          </div>
        </header>
        <main className="mx-auto max-w-6xl px-4 py-8">{children}</main>
        <footer className="border-t border-slate-200 bg-white py-6 text-center text-xs text-slate-500">
          MVP técnico — no constituye asesoría fiscal ni legal.
        </footer>
      </body>
    </html>
  );
}
