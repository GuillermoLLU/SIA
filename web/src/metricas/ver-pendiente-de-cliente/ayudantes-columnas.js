import { duracion, numero } from '../compartido/ayudantes-formato.js';
import { duracionConSigno } from './ayudantes-duracion.js';
import { tituloTrasElGuion } from '../compartido/ayudantes-sabana.js';
import { COLUMNAS_DE_LA_SABANA } from '../compartido/constantes-sabana.js';
import { enPendiente, hayNotas, motivoDe } from './ayudantes-pendiente.js';
import { horasDe, idmttr } from './ayudantes-resolucion.js';
import { SIN_DATO } from './constantes.js';

const compartida = (nombre) => COLUMNAS_DE_LA_SABANA.find(([n]) => n === nombre);

const conNota = (m, i) => hayNotas(m) && m.C.pn[i] >= 0;

export const columnas = (m, base) => [
  compartida('Incidencia'), ['Título', (mm, i) => tituloTrasElGuion(mm.C.su[i])], compartida('Prioridad'), compartida('Responsable'), compartida('Centro'), compartida('Módulo'),
  ['Antigüedad', (mm, i) => duracion(m.SNAP - mm.C.rep[i]), 'num'],
  ['En pendiente de cliente', (mm, i) => duracion(enPendiente(m, i)), 'num'],
  ['Última nota pública', (mm, i) => (conNota(m, i) ? `hace ${duracion(m.SNAP - m.C.pn[i])}` : SIN_DATO), 'num', (mm, i) => (conNota(m, i) ? m.SNAP - m.C.pn[i] : null)],
  ['Motivo', (mm, i) => (hayNotas(m) ? m.data.pendingReasons[motivoDe(m, i)] : '')],
  ['Veces en pendiente', (mm, i) => (hayNotas(m) ? numero(m.C.nC[i]) : SIN_DATO), 'num'],
  ['IDMTTR', (mm, i) => duracionConSigno(idmttr(horasDe(mm, i), base)), 'num'],
];
