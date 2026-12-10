import { CENTROS_DEL_EQUIPO, MODULOS_DEL_EQUIPO, TECNICOS_DEL_EQUIPO } from './constantes.js';
import { sinClave } from '../compartido/ayudantes-claves.js';

const ayuda = (que) => `De lo resuelto en el periodo, cuántas incidencias de cada ${que} ha resuelto cada técnico (el responsable al resolverla): cuanto más color, más resueltas. Los técnicos y los ${que === 'módulo' ? 'módulos' : 'centros'} con más volumen. Clic en una celda para filtrar.`;

export const vistaDeEquipo = (t, filas) => {
  const { m, ch } = t, resueltas = filas.filter((i) => m.C.as[i] && t.solved(i));
  return t.grid(
    ch.card('Resueltas por técnico y módulo', ch.heat('as', 'mo', TECNICOS_DEL_EQUIPO, MODULOS_DEL_EQUIPO, { rows: resueltas, skipR: sinClave, skipC: sinClave, title: true }), { span: 's12', tip: ayuda('módulo') }),
    ch.card('Resueltas por técnico y centro', ch.heat('as', 'ce', TECNICOS_DEL_EQUIPO, CENTROS_DEL_EQUIPO, { rows: resueltas, skipR: sinClave, skipC: sinClave, title: true }), { span: 's12', tip: ayuda('centro') }));
};
