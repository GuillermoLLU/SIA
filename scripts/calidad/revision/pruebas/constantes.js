import { createHash } from 'node:crypto';
import { fileURLToPath } from 'node:url';

export const ORDEN = fileURLToPath(new URL('../revision.js', import.meta.url));
export const VALIDOS = [['1024', 1024], ['55243', 55243], ['65535', 65535]];
export const NO_VALIDOS = [undefined, '', 'abc', '80', '1023', '65536', '99999', '12.5', '-1', ' 5000', '5000 ', '0x1F90', '١٢٣٤', '123456'];
export const USO = 'Di el puerto donde servir SIA, entre 1024 y 65535: npm run revision -- <puerto>.';
export const RANGO_BRIDGE = { desde: 30_000, hasta: 39_998 };
export const SONDEOS = 150;
export const SONDEO_MS = 100;
export const BASE = 'https://revision.supabase.co';
export const ESPERA_MS = 60_000;
export const LENTA = { timeout: 120_000 };
export const REVISION_BUENA = {
  portada: true,
  ping: true,
  sinSesion: { status: 401, texto: '{"error":"Inicia sesión.","auth":true}' },
  elena: { status: 200, texto: '{"progress":null}' },
  luis: { status: 401, texto: '{"error":"Elige tu contraseña para seguir.","auth":true}' },
  socket: true,
};
export const ADMIN = '00000000-0000-4000-8000-000000000001';
export const AGENTE = '00000000-0000-4000-8000-000000000002';
export const PARES = { ocupado: 31_000, conVecinoOcupado: 32_000, libre: 33_000 };
export const OCUPADOS = [PARES.ocupado, PARES.conVecinoOcupado + 1];
export const REGLA_DE_SERIE = { id: '00000000-0000-4000-8000-0000000000b1', name: 'Regla básica', criteria: ['recent', 'prio', 'month', 'severity', 'age'], builtin: true };
export const VISTAS_DE_AGENTE = ['chat', 'issues'];
export const BASE_DE_REVISION = { id: '00000000-0000-4000-8000-0000000000c1', name: 'Base de revisión' };
export const ACCESO_DE_REVISION = { id: BASE_DE_REVISION.id, url: 'https://revisionsiaconocimie.supabase.co', publishable_key: 'sb_publishable_revision0123456789', power_key: 'del-dueno-de-revision' };
export const PROYECTO_SGA = createHash('sha256').update('proyecto-sga').digest('hex');
export const PROYECTO_SISU = createHash('sha256').update('proyecto-sisu').digest('hex');
export const FILA_ASIGNADA = { base_id: BASE_DE_REVISION.id, base_name: BASE_DE_REVISION.name, url: ACCESO_DE_REVISION.url, publishable_key: ACCESO_DE_REVISION.publishable_key, group_name: null, group_token: null, power_key: null };
export const PROYECTOS_DE_LA_BASE = [{ id: 1, name: 'SGA', description: 'Conocimiento de SGA' }, { id: 2, name: 'SISU', description: 'Conocimiento de SISU' }];
export const TABLAS_INICIALES = {
  projects: PROYECTOS_DE_LA_BASE,
  access_groups: [{ token: 'proyecto-sga', name: 'SGA' }, { token: 'proyecto-sisu', name: 'SISU' }],
  access_grants: [{ token: 'proyecto-sga', project_id: 1 }, { token: 'proyecto-sisu', project_id: 2 }],
  contexts: [{ id: 10, project_id: 1, name: 'SGA' }, { id: 20, project_id: 2, name: 'SISU' }],
  context_entries: [{ id: 100, context_id: 10 }, { id: 101, context_id: 10 }, { id: 102, context_id: 20 }],
  project_links: [
    { id: 1, project_id: 1, title: 'Jira del SGA', url: 'https://jira.sga.test', image: null, notes: '**Entrar** con la cuenta del equipo.', created_at: '2026-12-01T09:00:00.000Z', updated_at: '2026-12-01T09:00:00.000Z' },
    { id: 2, project_id: 2, title: 'Confluence de SISU', url: 'https://confluence.sisu.test', image: null, notes: null, created_at: '2026-12-01T09:00:00.000Z', updated_at: '2026-12-01T09:00:00.000Z' },
  ],
};

export const SERVIDOR = new URL('../../../../server/index.js', import.meta.url);
export const COPILOT_FALSO = { loggedIn: false, code: 'REVI-SION', direccion: 'https://revision.invalid/copilot', error: 'Cancelado.', ok: true };
export const ELENA_ID = '00000000-0000-4000-8000-0000000000e1';
export const LUIS_ID = '00000000-0000-4000-8000-0000000000e2';
export const MARTA_ID = '00000000-0000-4000-8000-0000000000e3';
export const PAULA_ID = '00000000-0000-4000-8000-0000000000e4';
export const AHORA_DE_REVISION = new Date('2026-12-03T10:00:00');
export const REPARTOS = [['Incidencias entrantes', 'incoming'], ['Backlog sin prioridad', 'backlog-age'], ['Backlog básico', 'backlog-severity']];
export const ENTRANTES_ID = '00000000-0000-4000-8000-0000000000f1';
