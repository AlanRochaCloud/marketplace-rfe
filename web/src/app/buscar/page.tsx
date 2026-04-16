'use client';

import { useState, useEffect } from 'react';

interface RFE {
  id: string;
  nombreComercial: string;
  ubicacion: string;
  capacidadTotalM2: number;
  capacidadDisponibleM2: number;
  contacto: string;
}

export default function BuscarPage() {
  const [rfes, setRfes] = useState<RFE[]>([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    cargarRFE();
  }, []);

  const cargarRFE = async () => {
    try {
      setCargando(true);
      const response = await fetch('http://localhost:4000/api/rfe');
      const data = await response.json();
      setRfes(data.data || []);
      setError('');
    } catch (err) {
      setError('Error al cargar los RFE');
      console.error(err);
    } finally {
      setCargando(false);
    }
  };

  if (cargando) {
    return <div className="p-8 text-center">Cargando RFE...</div>;
  }

  if (error) {
    return <div className="p-8 text-center text-red-500">{error}</div>;
  }

  return (
    <div className="p-8">
      <h1 className="text-2xl font-bold mb-6">Listado de RFE</h1>
      <div className="grid gap-4">
        {rfes.map((rfe) => (
          <div key={rfe.id} className="border rounded-lg p-4 shadow-sm">
            <h2 className="text-xl font-semibold">{rfe.nombreComercial}</h2>
            <p className="text-gray-600">📍 {rfe.ubicacion}</p>
            <p className="text-sm">📊 Capacidad total: {rfe.capacidadTotalM2} m²</p>
            <p className="text-sm">✅ Disponible: {rfe.capacidadDisponibleM2} m²</p>
            <p className="text-sm">📧 Contacto: {rfe.contacto}</p>
          </div>
        ))}
      </div>
    </div>
  );
}