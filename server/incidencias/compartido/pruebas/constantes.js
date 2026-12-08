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
export const BBDD_V4 = `CREATE TABLE resolve_drafts (user_id TEXT NOT NULL, issue_id TEXT NOT NULL, at TEXT NOT NULL, note TEXT, what TEXT, how TEXT, prevent TEXT, lang TEXT, step INTEGER, PRIMARY KEY (user_id, issue_id));
  INSERT INTO resolve_drafts (user_id, issue_id, at, note, lang, step) VALUES ('u', 'INC1', 'ayer', 'escrito', 'en', 3);
  PRAGMA user_version = 4;`;
export const PNG = 'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==';
export const FOTO_FIJA = fileURLToPath(new URL('./foto.json', import.meta.url));
export const FILA = { INCIDENTNUMBER: 'INC1', SUMMARY: '', PRIORITY: 'HIGH', STATUS: 'ASSIGNED', STATUSREASON: '', ASSIGNEE: '', ASSIGNEDGROUP: 'AYS SOPORTE', TAGS: '', REPORTEDDATE: '2026-10-20 09:00:12.000', LASTMODIFIEDDATE: '2026-10-21 13:10:00.000', LASTRESOLUTIONDATE: '', NOTES: '', CATEGORIZATIONTIER1: '', CATEGORIZATIONTIER2: '', CATEGORIZATIONTIER3: '', RESOLUTION: '', VENDORTICKETNUMBER: '', CHILDREQUEST: '', LINKREMEDY: '', AUDIT_DETAIL: '', WORKLOG_DETAIL: '' };
export const INCIDENCIA_DE_REMEDY = {
  'Incident Number': 'INC1', Description: '900101 Alta No imprime', 'Detailed Decription': 'Detalle', TAGS: 'SISUINC', Priority: 'High', Status: 'In Progress', Status_Reason: null, Assignee: 'Ana',
  'Assigned Group': 'AYS SOPORTE', 'Reported Date': new Date('2026-12-01T08:10:00').toISOString(), 'Last Modified Date': new Date('2026-12-01T09:00:00').toISOString(), 'Last Resolved Date': null,
  'Product Categorization Tier 1': 'AYS CENTRO', 'Product Categorization Tier 2': 'SGA', 'Product Categorization Tier 3': 'Expediciones', 'Product Name': 'EWMS',
  'Categorization Tier 1': 'OPERACIONAL', 'Categorization Tier 3': 'BUG DEL SISTEMA', 'Service Type': 'User Service Restoration', Resolution: 'Hecho', 'Vendor Ticket Number': 'SISUPAC-1', 'Child Request': 'INC8',
};
// la categorización: un resumen sin título y unos catálogos de Remedy, como filas, y unas entradas del de producto
export const RESUMEN = '100297 Alta ECOM CADENAS BR 287';
export const PRODUCTO = [
  ['AYS BR', 'ECOM CADENAS', 'PACKING', '453-GESTIÓN'],
  ['AYS BR', 'ECOM CADENAS', 'ORDERS', '453-GESTIÓN'],
  ['AYS BR', 'ECOM ZARA', 'PACKING', ''],
  ['AYS PL', 'ECOM ZARA', '', ''],
];
export const CATALOGO = { product: PRODUCTO, operational: [['BUG DEL SISTEMA'], ['USUARIOS'], ['TAREA PROGRAMADA'], ['DATOS MAESTROS']] };
export const ENTRADAS_DE_PRODUCTO = [{ 'Product Categorization Tier 1': 'AYS BR', 'Product Categorization Tier 2': 'ECOM CADENAS', 'Product Categorization Tier 3': 'PACKING', 'Product Name': null }];
