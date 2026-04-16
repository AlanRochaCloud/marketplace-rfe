'use client';

import { useEffect, useMemo, useState } from 'react';
import { MapContainer, TileLayer, CircleMarker, Popup } from 'react-leaflet';
import { searchRfe, type RfeListing } from '@/lib/api';
import 'leaflet/dist/leaflet.css';

/** Color según % de ocupación declarada (mapa de calor estático MVP). */
function colorForOccupancy(pct: number): string {
  if (pct < 50) return '#16a34a';
  if (pct <= 80) return '#ca8a04';
  return '#dc2626';
}

export default function RfeMap() {
  const [items, setItems] = useState<RfeListing[]>([]);
  const [err, setErr] = useState<string | null>(null);

  useEffect(() => {
    searchRfe({})
      .then((r) => setItems(r.items))
      .catch((e: unknown) => setErr(e instanceof Error ? e.message : 'Error'));
  }, []);

  const center = useMemo((): [number, number] => {
    if (items[0]) return [items[0].latitude, items[0].longitude];
    return [24.0, -102.5];
  }, [items]);

  return (
    <div className="space-y-3">
      {err && <p className="text-sm text-red-600">{err}</p>}
      <div className="h-[480px] w-full overflow-hidden rounded-xl ring-1 ring-slate-200">
        <MapContainer center={center} zoom={items.length ? 6 : 4} style={{ height: '100%', width: '100%' }}>
          <TileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />
          {items.map((it) => {
            const c = colorForOccupancy(it.capacityUsedPct);
            return (
              <CircleMarker
                key={it.id}
                center={[it.latitude, it.longitude]}
                radius={14}
                pathOptions={{ color: c, fillColor: c, fillOpacity: 0.35, weight: 2 }}
              >
                <Popup>
                  <div className="text-sm">
                    <div className="font-semibold">{it.name}</div>
                    <div>
                      {it.city}, {it.state}
                    </div>
                    <div>Ocupación declarada: {it.capacityUsedPct}%</div>
                    {it.storageRateNote && <div className="mt-1 text-slate-600">{it.storageRateNote}</div>}
                  </div>
                </Popup>
              </CircleMarker>
            );
          })}
        </MapContainer>
      </div>
      <p className="text-xs text-slate-500">
        Leyenda: verde &lt;50% ocupación, amarillo 50–80%, rojo &gt;80%. Datos manuales / semilla en Fase 1.
      </p>
    </div>
  );
}
