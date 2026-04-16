import { XMLParser } from 'fast-xml-parser';

export type PartidaInventario = {
  fraccion?: string;
  cantidad?: number;
  unidad?: string;
  descripcion?: string;
};

export type Anexo24ParseResult = {
  /** Resumen heurístico: el SAT puede usar esquemas distintos; revisar XSD oficial. */
  partidas: PartidaInventario[];
  advertencias: string[];
  clavesSuperiores: string[];
};

const parser = new XMLParser({
  ignoreAttributes: false,
  trimValues: true,
  isArray: (name) => ['Partida', 'partida', 'Inventario', 'Detalle'].includes(name),
});

/**
 * Intenta extraer partidas de inventario desde XML de reporte tipo Anexo 24.
 * Los archivos reales dependen del esquema SAT vigente: este parser es tolerante
 * y busca nodos con fracción + cantidad.
 */
export function parseAnexo24Xml(xml: string): Anexo24ParseResult {
  const advertencias: string[] = [];
  let obj: unknown;
  try {
    obj = parser.parse(xml);
  } catch {
    advertencias.push('No se pudo analizar el XML (formato inválido).');
    return { partidas: [], advertencias, clavesSuperiores: [] };
  }

  const root = obj as Record<string, unknown>;
  const clavesSuperiores = Object.keys(root);
  const partidas: PartidaInventario[] = [];

  walk(root, partidas, advertencias);

  if (partidas.length === 0) {
    advertencias.push(
      'No se encontraron partidas reconocibles. Valida el XSD del SAT o ajusta el mapeo en anexo24.service.ts.',
    );
  }

  return { partidas, advertencias, clavesSuperiores };
}

function walk(node: unknown, acc: PartidaInventario[], advertencias: string[]): void {
  if (node === null || node === undefined) return;
  if (typeof node !== 'object') return;

  if (Array.isArray(node)) {
    for (const item of node) walk(item, acc, advertencias);
    return;
  }

  const o = node as Record<string, unknown>;

  const fr = pickFraccion(o);
  const qty = pickCantidad(o);
  if (fr || qty !== undefined) {
    acc.push({
      fraccion: fr,
      cantidad: qty,
      unidad: pickString(o, ['Unidad', 'unidad', 'UM']),
      descripcion: pickString(o, ['Descripcion', 'descripcion', 'Descripción', 'desc']),
    });
  }

  for (const v of Object.values(o)) {
    if (typeof v === 'object') walk(v, acc, advertencias);
  }
}

function pickFraccion(o: Record<string, unknown>): string | undefined {
  const s = pickString(o, ['Fraccion', 'fraccion', 'Fracción', 'fraccionArancelaria', 'clave']);
  return s?.replace(/\s+/g, '');
}

function pickCantidad(o: Record<string, unknown>): number | undefined {
  const keys = ['Cantidad', 'cantidad', 'Saldo', 'saldo', 'Existencia', 'existencia'];
  for (const k of keys) {
    const v = o[k];
    if (typeof v === 'number' && !Number.isNaN(v)) return v;
    if (typeof v === 'string') {
      const n = Number(v.replace(/,/g, ''));
      if (!Number.isNaN(n)) return n;
    }
  }
  return undefined;
}

function pickString(o: Record<string, unknown>, keys: string[]): string | undefined {
  for (const k of keys) {
    const v = o[k];
    if (typeof v === 'string' && v.trim()) return v.trim();
  }
  return undefined;
}
