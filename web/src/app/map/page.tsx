import dynamic from 'next/dynamic';

const RfeMap = dynamic(() => import('@/components/RfeMap'), { ssr: false });

export default function MapPage() {
  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Mapa de calor (ocupación)</h1>
        <p className="text-sm text-slate-600">
          OpenStreetMap + Leaflet (sin costo de API). En Fase 4 se conecta a ocupación en tiempo real vía Anexo 24.
        </p>
      </div>
      <RfeMap />
    </div>
  );
}
