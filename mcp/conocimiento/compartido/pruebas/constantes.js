import { randomUUID } from 'node:crypto';
import { fileURLToPath, pathToFileURL } from 'node:url';

export const URL_DE_BASE = 'https://base.e2e.test';
export const CLAVE_DE_BASE = randomUUID();
export const TOPE_DE_PETICIONES = 20;
export const METODOS = { GET: 'leer', POST: 'insertar', DELETE: 'borrar' };
export const SERVIDOR = fileURLToPath(new URL('../../../index.js', import.meta.url));
export const FALSOS = pathToFileURL(fileURLToPath(new URL('./falsos.js', import.meta.url))).href;
export const MODELO_FALSO = new URL('./modelo-falso.js', import.meta.url).href;
export const E2E = { timeout: 30_000 };
export const TOKENS = 'token-sga,token-sisu';
export const PROYECTOS = [7, 8];
export const TABLAS = {
  projects: [{ id: 7, name: 'SGA' }, { id: 8, name: 'SISU' }, { id: 9, name: 'Ajeno' }],
  contexts: [
    { id: 70, project_id: 7, name: 'General', description: 'Lo de SGA' },
    { id: 80, project_id: 8, name: 'SISU', description: '' },
    { id: 90, project_id: 9, name: 'Ajeno', description: '' },
  ],
  context_entries: [
    { id: 700, context_id: 70, content: 'Una entrada ñ 😀', source_type: 'conversation', source_agent: 'sia', created_by: 'sia', created_at: '2026-01-01T00:00:00Z' },
    { id: 701, context_id: 70, content: 'Otra entrada', source_type: 'file', source_agent: 'sia', created_by: 'sia', created_at: '2026-01-02T00:00:00Z' },
    { id: 900, context_id: 90, content: 'Entrada ajena', source_type: 'file', source_agent: 'sia', created_by: 'sia', created_at: '2026-01-03T00:00:00Z' },
  ],
  context_chunks: [
    { id: 1, entry_id: 700, chunk_text: 'Una entrada ñ 😀', chunk_index: 0, embedding: '[1]' },
    { id: 2, entry_id: 701, chunk_text: 'Otra entrada', chunk_index: 0, embedding: '[2]' },
    { id: 3, entry_id: 900, chunk_text: 'Entrada ajena', chunk_index: 0, embedding: '[3]' },
  ],
};
