import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import { parseAnexo24Xml } from '../services/anexo24.service.js';

const __dirname = dirname(fileURLToPath(import.meta.url));

describe('parseAnexo24Xml', () => {
  it('extrae partidas del XML de ejemplo', () => {
    const xml = readFileSync(join(__dirname, '../../fixtures/anexo24-sample.xml'), 'utf-8');
    const r = parseAnexo24Xml(xml);
    expect(r.partidas.length).toBeGreaterThanOrEqual(1);
    expect(r.clavesSuperiores).toContain('ReporteAnexo24');
  });
});
