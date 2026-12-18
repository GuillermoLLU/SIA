import { DESTINOS, TICKETS_ABIERTOS } from '../constantes-catalogo.js';
import { ANALISIS, AT, COMPROBADO, INICIO, ISSUE } from './constantes.js';

export const SISUPAC = DESTINOS[0];
export const ERA = DESTINOS[4];
export const CHANGEMGT = DESTINOS[5];
export const COURIER = DESTINOS[6];
export const RETURNS = DESTINOS[7];
export const MAESTROS = DESTINOS[9];
export const TELECO = DESTINOS[10];
export const AS400 = DESTINOS[11];
export const OPERACIONES = DESTINOS[12];
export const SIN_HERRAMIENTA = { id: 'sin', name: 'Sin herramienta · N2', level: 'N2', via: 'SIGLO', opens: 'none' };
export const DESARROLLO_RARO = { id: 'd"1', name: 'Des <a> · N3', level: 'N3', via: 'SIGLO', opens: 'jira', project: 'P&1' };
const IOP_RARO = { id: 'r"1', name: 'Ruta <1> · N2', level: 'N2', via: 'IOP', opens: 'remedy' };
const CANAL_RARO = { id: 'c<1>', name: 'Canal <c> · N2', level: 'N2', via: 'Correo', opens: 'none' };
export const DESTINOS_RAROS = [CANAL_RARO, IOP_RARO, DESARROLLO_RARO];
export const CONTEXTO = { issue: ISSUE, destinos: DESTINOS };
export const ENCONTRADOS = TICKETS_ABIERTOS.slice(0, 2);
export const COMPLETO = { mode: 'escalate', dest: 'sisupac', reason: 'Se para la cola', mins: 'form,logs', jiraPriority: 'HIGH' };
export const FALTA_LO_MINIMO = { field: 'mins', text: 'Confirma lo mínimo para seguir' };
export const FALTA_LA_EVIDENCIA = { field: 'sent', text: 'Cuenta qué has enviado para seguir' };
export const FALTA_EL_COMENTARIO = { field: 'comment', text: 'Escribe el comentario para seguir' };
export const MOTIVO_BREVE = { title: 'Motivo muy breve', ok: 'Continuar', text: 'El destino puede devolverla.' };
export const EVIDENCIA_BREVE = { title: 'Evidencia muy breve', ok: 'Continuar', text: 'Es la única prueba del escalado.' };
export const COMENTARIO_DEL_FEED = `Nueva incidencia relacionada: INC1 (centro 100497).\n\nSituación inicial: La PDA 3 no lee\n\nAnálisis: ${ANALISIS.text}`;
export const SOLO_INICIAL = { notes: [COMPROBADO.notes[0], { key: 'analysis', label: 'Análisis', note: { ...ANALISIS, text: '' } }] };
export const SIN_RECURRENCIA = { ...COMPROBADO, notes: COMPROBADO.notes.filter((nota) => nota.key !== 'recurrence') };
export const ABIERTO_RARO = { ticket: 'T<1>', dest: 'nadie', title: 'A & "B"', issues: 1, since: '', why: ['<w>'] };
export const DETALLE_RARO = {
  ticket: 'T&1', dest: 'nadie', title: 'A <b>', issues: 1, since: '', moved: '', state: '<s>', priority: '<P>',
  description: 'x < y', comment: { by: '<by>', at: '2026-10-29 11:40', text: '<t>' }, waiting: [{ id: '<i>', center: '<c>' }],
};
export const DETALLE_VACIO = { ticket: 'T1', dest: 'sisupac', title: 'T', issues: 0, since: '2026-10-27 09:12', moved: '2026-10-29 11:40', state: '', priority: '', description: '', comment: null, waiting: [] };
export const FICHEROS = [{ name: 'logs <1>.zip', size: 2048 }, { name: 'cap"1".png', size: 1024, n: 2, url: 'blob:x"y' }];
export const CABECERAS = { Authorization: 'Bearer prueba' };
export const CON_CUERPO = { 'Content-Type': 'application/json', ...CABECERAS };
export const ESCALADO = { ticket: 'SISUPAC-0000' };
export const RUTAS_DEL_BRIDGE = {
  'GET /api/issues/INC%201%2Fx/escalate': () => ({ status: 200, body: INICIO }),
  'GET /api/issues//escalate': () => ({ status: 404, body: { error: 'No existe la incidencia' } }),
  'PUT /api/issues/INC1/escalate/draft': () => ({ status: 200, body: { at: AT } }),
  'POST /api/issues/INC1/escalate': () => ({ status: 200, body: ESCALADO }),
  'POST /api/issues/INC2/escalate': () => ({ status: 409, body: { error: 'Ya está escalada' } }),
};
export const POR_FUERA = { plataforma: 'Correo', enlace: 'TEC-1234', nota: '' };
