import { randomUUID } from 'node:crypto';
import { fileURLToPath, pathToFileURL } from 'node:url';

export const ORDEN = fileURLToPath(new URL('../copiar-conocimiento.js', import.meta.url));
export const BASES_FALSAS = pathToFileURL(fileURLToPath(new URL('./bases-falsas.js', import.meta.url))).href;
export const E2E = { timeout: 30_000 };
export const ORIGEN = { url: 'https://origen.e2e.test', clave: randomUUID() };
export const DESTINO = { url: 'https://destino.e2e.test', clave: randomUUID() };
export const CONOCIMIENTO = {
  projects: [{ id: 7, name: 'SGA', description: 'El almacén' }, { id: 8, name: 'SISU', description: null }],
  contexts: [{ id: 70, project_id: 7, name: 'General', description: '' }, { id: 80, project_id: 8, name: 'SISU', description: '' }],
  context_entries: [
    { id: 700, context_id: 70, content: 'Entrada de SGA ñ', source_type: 'conversation', source_agent: 'sia', created_by: 'sia', created_at: '2026-01-01T00:00:00Z' },
    { id: 800, context_id: 80, content: 'Entrada de SISU', source_type: 'file', source_agent: 'sia', created_by: 'sia', created_at: '2026-01-02T00:00:00Z' },
  ],
  context_chunks: [
    { id: 1, entry_id: 700, chunk_text: 'Entrada', chunk_index: 0, embedding: '[1,2]' },
    { id: 2, entry_id: 700, chunk_text: 'de SGA ñ', chunk_index: 1, embedding: '[3,4]' },
    { id: 3, entry_id: 800, chunk_text: 'Entrada de SISU', chunk_index: 0, embedding: '[5,6]' },
  ],
  access_groups: [{ token: 'token-sga', name: 'SGA', created_at: '2026-01-01T00:00:00Z' }, { token: 'token-sisu', name: 'SISU', created_at: '2026-01-02T00:00:00Z' }],
  access_grants: [{ token: 'token-sga', project_id: 7 }, { token: 'token-sisu', project_id: 8 }],
};
export const TOPE_DE_TANDAS = 20;
export const SIN_OPCIONES = { conAcceso: false, solo: [] };
export const PROYECTOS = [{ id: 1, name: 'SGA' }, { id: 2, name: 'SISU' }];
export const ENTORNO = { SRC_SUPABASE_URL: 'https://origen.test', SRC_SUPABASE_KEY: 'a', SIA_SUPABASE_URL: 'https://destino.test', SIA_SUPABASE_KEY: 'b' };
