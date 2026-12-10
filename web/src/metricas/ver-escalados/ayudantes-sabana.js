import { duracion, duracionConSigno } from '../compartido/ayudantes-formato.js';
import { horasDe, idmttr } from '../compartido/ayudantes-mttr.js';
import { tituloTrasElGuion } from '../compartido/ayudantes-sabana.js';
import { COLUMNAS_DE_LA_SABANA } from '../compartido/constantes-sabana.js';
import { duracionORaya } from './ayudantes-formato.js';
import { tescDe } from './ayudantes-tiempos.js';

const comun = (nombre) => COLUMNAS_DE_LA_SABANA.find(([l]) => l === nombre);

const columnasDeTiempo = (base, modo) => [
  ['THesc', (m, i) => duracionORaya(m.C.the[i]), 'num'],
  ['Tesc', (m, i) => duracionORaya(tescDe(m, i)), 'num'],
  ...(modo.conTescR ? [['Tesc-r', (m, i) => duracionORaya(m.C.tsr[i]), 'num']] : []),
  [modo.tiempo, (m, i) => duracion(horasDe(m, i)), 'num'],
  ['IDMTTR', (m, i) => duracionConSigno(idmttr(horasDe(m, i), base)), 'num'],
];

const columnasDeLaSabana = (base, modo) => [
  comun('Incidencia'),
  ['Proyecto Jira', (m, i) => (m.C.vp[i] ? m.DIMS.vp.label(m.C.vp[i]) : '')],
  ['Título', (m, i) => tituloTrasElGuion(m.C.su[i])], comun('Prioridad'), comun('Responsable'), comun('Centro'), comun('Vendor Ticket Number'),
  ...columnasDeTiempo(base, modo),
];

export const ponerLaSabana = (t, { lista, base, modo }) => {
  t.ui.escSheet = { list: lista, cols: columnasDeLaSabana(base, modo) };
};
