import { DIALOGO } from '../../../ui/pruebas/constantes-dialogo.js';

export const API_BASE = 'http://bridge.test/api';
export const HTML = `<div data-marca="mesa"></div>${DIALOGO}`;
const ANA_11 = { at: '2026-10-28 11:05', who: 'ANA', text: 'Cola <llena>' };
export const RESOLUCION = { at: '2026-10-28 11:40', who: 'LUIS', text: 'Se libera' };
const NOTAS = [
  { key: 'initial', label: 'Situación inicial', note: { at: '2026-10-28 10:00', who: 'ANA', text: 'No sale' } },
  { key: 'diagnosis', label: 'Diagnóstico', note: ANA_11 },
  { key: 'resolution', label: 'Resolución', note: null },
];
export const COMPROBADO = { notes: NOTAS, missing: [], draft: { what: { value: 'Cola <llena>', from: 'diagnóstico (28/10 11:05, ANA)' }, how: null }, resolution: null, warnings: [] };
export const CON_RESOLUCION = { ...COMPROBADO, notes: [...NOTAS.slice(0, 2), { key: 'resolution', label: 'Resolución', note: RESOLUCION }], draft: { what: null, how: { value: 'Se libera', from: 'resolución' } }, resolution: RESOLUCION, warnings: ['Tiene el ticket de proveedor SISUPAC-1: avisa de que se ha resuelto.'] };
export const BLOQUEADO = { ...COMPROBADO, notes: [{ key: 'initial', label: 'Situación inicial', note: null }, ...NOTAS.slice(1)], missing: ['Situación inicial'] };
export const CATEGORIAS = [{ id: 'bug', label: 'Bug del sistema' }, { id: 'operativa', label: 'Error operativa' }, { id: 'usuarios', label: 'Usuarios <x>' }];
export const IMAGENES = [{ n: 1, name: 'cola<1>.png', type: 'image/png', size: 2048, url: 'blob:x' }, { n: 2, name: 'b.png', type: 'image/png', size: 3 * 1024 * 1024 }];
export const GUARDADO = { at: '2026-10-28T14:20:00.000Z', note: 'Mi nota [imagen1]', what: 'Lo mío [imagen2]', how: '', prevent: 'P', category: 'operativa', lang: 'en', step: 3, images: IMAGENES };
export const COMPLETO = { note: 'n'.repeat(400), what: 'w'.repeat(250), how: 'h'.repeat(250), prevent: 'p'.repeat(250), category: 'bug' };
export const MITAD = { note: 'n'.repeat(200), what: 'w'.repeat(125), how: 'h [imagen1] [imagen2]', prevent: '', category: '' };
export const MOTIVOS = [{ id: 'sin-logs', label: 'Al ir a analizar ya no había logs' }, { id: 'sin-trazas', label: 'No hay trazas <y> no se reproduce' }];
export const PRODUCTO = { warehouse: 'AYS ES13 <Illescas>', sga: 'ECOM ZARA ES13', system: '', name: 'QA9-GESTIÓN' };
export const CIERRE = { categorias: CATEGORIAS, motivos: MOTIVOS, producto: PRODUCTO };
export const INICIO = { check: COMPROBADO, categories: CATEGORIAS, reasons: MOTIVOS, product: PRODUCTO, draft: null };
export const CON_SIN_ANALIZAR = { ...INICIO, categories: [...CATEGORIAS, { id: 'NO ANALIZADA', label: 'NO ANALIZADA' }] };
export const AT = '2026-10-28T14:21:00.000Z';
export const DIEZ = Array.from({ length: 10 }, (vacio, i) => ({ n: i + 1, name: `i${i}.png`, size: 1 }));
export const QUIEN_RESUELVE = { id: 'u-lola', email: 'e2e@sia.test', name: 'Lola Pérez', views: ['issues'] };
const DEL_METODO = ['SITUACION INICIAL', 'RECURRENCIA', 'ANTECEDENTES', 'ANALISIS', 'DIAGNOSTICO'].map((etiqueta, k) => ({ at: `2026-10-28 10:0${k}`, who: 'LOLA PEREZ', text: `[${etiqueta}] La cola de la PDA 3 se para al leer un bulto sin etiqueta` }));
export const FOTO = {
  taken: '2026-10-28T11:10:00.000Z',
  issues: [{ id: 'INC1', center: 'Tienda 1', text: 'PDA sin red', priority: 'HIGH', status: 'IN_PROGRESS', reason: '', assignee: 'LOLA PEREZ', group: 'AYS SOPORTE', sisu: false, prio: false, reported: '2026-10-27 09:00', modified: '2026-10-28 10:10', resolved: '', notes: '', category: '', resolution: '', vendorTicket: '', related: '', link: '', changes: [], worklog: DEL_METODO }],
};
export const NOTA_E2E = 'Se reinicia el servicio de colas de la PDA 3 y se reetiqueta el bulto que la bloqueaba.';
export const PREGUNTA_E2E = 'La cola se paraba con un bulto sin etiqueta y ya funciona.';
export const COPILOT_FALSO = new URL('./copilot-falso.js', import.meta.url);
export const SUGERENCIA = 'GET /api/issues/INC1/resolve/suggestion';
export const INSIGNIA = '<em class="rv-cat-badge" data-marca="recomendada">Recomendada</em>';
