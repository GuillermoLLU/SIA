import { fileURLToPath, pathToFileURL } from 'node:url';

export const TOMADA = '2026-10-04T09:44:00.000Z';
export const ANA = { id: '11111111-1111-4111-8111-111111111111', email: 'ana@sia.test', name: 'Ana López', role: 'user', views: ['issues', 'backlog'], groups: ['SGA', 'SISU'] };
export const LUIS = { id: '22222222-2222-4222-8222-222222222222', name: 'Luis Pérez', groups: ['SGA'] };
export const QUIEN = { user: ANA, accessToken: 'jwt-de-ana' };
export const BASE_DE_LA_ISSUE = { center: '100537', text: 'PDA sin red', priority: 'MEDIUM', status: 'ASSIGNED', reason: '', assignee: '', group: 'AYS SOPORTE', sisu: false, prio: false, reported: '2026-10-02 10:00', modified: '2026-10-02 10:00', resolved: '', notes: 'No va', category: 'A › B', resolution: '', vendorTicket: '', related: '', link: '', changes: [], worklog: [] };
export const PLATAFORMA_FALSA = pathToFileURL(fileURLToPath(new URL('./plataforma-falsa.js', import.meta.url))).href;
export const LLAMADAS = 'incidencias-falsa.json';
export const VACIA = { cogidas: [], movimientos: [], notas: [], traspasos: [], misMovimientos: [], companeros: [] };
export const REGLA_NUEVA = '33333333-3333-4333-8333-333333333333';
export const NOTA_NUEVA = 9;
export const AHORA_COLA = new Date('2026-10-04T11:44:00');
export const BBDD_V1 = `CREATE TABLE resolve_drafts (user_id TEXT NOT NULL, issue_id TEXT NOT NULL, at TEXT NOT NULL, note TEXT, what TEXT, how TEXT, prevent TEXT, file_name TEXT, file_type TEXT, file_data BLOB, PRIMARY KEY (user_id, issue_id));
  INSERT INTO resolve_drafts (user_id, issue_id, at, note, file_name, file_type, file_data) VALUES ('u', 'INC1', 'ayer', 'escrito', 'a.png', 'image/png', CAST('png' AS BLOB));
  PRAGMA user_version = 1;`;
export const FOTO_FIJA = fileURLToPath(new URL('./foto.json', import.meta.url));
