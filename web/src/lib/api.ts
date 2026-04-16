const base = 'http://localhost:4001';
export type UserRole = 'IMPORTADOR' | 'RFE' | 'ADMIN';

export type AuthResponse = {
  token: string;
  user: { id: string; email: string; role: UserRole };
};

export type RfeListing = {
  id: string;
  name: string;
  city: string;
  state: string;
  latitude: number;
  longitude: number;
  capacityTotalM3: number | null;
  capacityUsedPct: number;
  merchandiseNote: string | null;
  storageRateNote: string | null;
  contactEmail: string;
  contactPhone: string | null;
};

export function getToken(): string | null {
  if (typeof window === 'undefined') return null;
  return window.localStorage.getItem('rfe_token');
}

export function setToken(token: string | null): void {
  if (typeof window === 'undefined') return;
  if (token) window.localStorage.setItem('rfe_token', token);
  else window.localStorage.removeItem('rfe_token');
}

async function apiFetch<T>(path: string, init?: RequestInit): Promise<T> {
  const headers = new Headers(init?.headers);
  headers.set('Content-Type', 'application/json');
  const t = getToken();
  if (t) headers.set('Authorization', `Bearer ${t}`);
  const res = await fetch(`${base}${path}`, { ...init, headers });
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error((err as { error?: string }).error ?? res.statusText);
  }
  return res.json() as Promise<T>;
}

// Login
export async function loginRequest(email: string, password: string): Promise<AuthResponse> {
  return apiFetch<AuthResponse>('/api/auth/login', {
    method: 'POST',
    body: JSON.stringify({ email, password }),
  });
}

// Register
export async function registerRequest(email: string, password: string, nombre: string, tipo: UserRole): Promise<AuthResponse> {
  return apiFetch<AuthResponse>('/api/auth/register', {
    method: 'POST',
    body: JSON.stringify({ email, password, nombre, tipo }),
  });
}

// Buscar RFE (versión simplificada que funciona con el backend actual)
export async function searchRfe(params: { city?: string; state?: string; fraction?: string }) {
  // Usa el endpoint básico /api/rfe
  const response = await fetch(`${base}/api/rfe`);
  
  if (!response.ok) {
    throw new Error('Error al cargar RFE');
  }
  
  const data = await response.json();
  
  // Extraer los items (el backend puede devolver data en diferentes formatos)
  let items = data.data || data.items || data;
  
  // Si no es un array, convertirlo
  if (!Array.isArray(items)) {
    items = [];
  }
  
  // Filtrar por ciudad si se especificó
  if (params.city && params.city.trim() !== '') {
    items = items.filter((rfe: any) => 
      rfe.ubicacion?.toLowerCase().includes(params.city!.toLowerCase()) ||
      rfe.city?.toLowerCase().includes(params.city!.toLowerCase())
    );
  }
  
  // Filtrar por estado si se especificó
  if (params.state && params.state.trim() !== '') {
    items = items.filter((rfe: any) => 
      rfe.estado?.toLowerCase().includes(params.state!.toLowerCase()) ||
      rfe.state?.toLowerCase().includes(params.state!.toLowerCase())
    );
  }
  
  return { items };
}

// Crear contacto
export async function createContact(rfeListingId: string, message: string) {
  return apiFetch<unknown>('/api/contactos', {
    method: 'POST',
    body: JSON.stringify({ rfeId: rfeListingId, mensaje: message }),
  });
}

// Mis contactos
export async function myContacts() {
  return apiFetch<{ items: unknown[] }>('/api/contactos/mis-contactos');
}

// Bandeja de entrada del RFE
export async function rfeInbox() {
  return apiFetch<{ items: unknown[] }>('/api/contactos/mis-contactos');
}

// Mis comisiones
export async function myCommissions() {
  return apiFetch<{ items: unknown[] }>('/api/contactos/mis-contactos');
}

// Mis listados de RFE
export async function myRfeListings() {
  const response = await fetch(`${base}/api/rfe`);
  if (!response.ok) {
    throw new Error('Error al cargar listados');
  }
  const data = await response.json();
  const items = data.data || data.items || data;
  return { items: Array.isArray(items) ? items : [] };
}