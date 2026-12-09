import { duracion, duracionConSigno, numero } from '../compartido/ayudantes-formato.js';
import { conUnDecimal, porcentajeConUnDecimal } from './ayudantes-formato.js';
import { FILTRO_DE_ABIERTAS, NOTA_DE_LOS_TIEMPOS, NOTA_DEL_HORARIO } from './constantes.js';

export const CIFRAS = [
  ['n', 'Recibidas', numero, null, 'Incidencias recibidas en el periodo.'],
  ['perWeekday', 'Entrantes entre semana', conUnDecimal, null, 'La media de las recibidas cada día de lunes a viernes del periodo (también los que no entra ninguna), a cualquier hora.'],
  ['perWeekend', 'Entrantes en finde', conUnDecimal, null, 'La media de las recibidas cada sábado y domingo del periodo (también los que no entra ninguna), a cualquier hora. Sin ningún fin de semana en el periodo, —.'],
  ['resolved', '% de resolución', porcentajeConUnDecimal, 'high', 'De lo recibido en el periodo, lo que ya está resuelto o cerrado.', 'sit:6'],
  ['tatt', 'Tatt', duracion, 'low', `De la apertura a la primera atención: el primer paso a En curso o la primera nota [SITUACION INICIAL], lo que llegue antes; sin atender aún, hasta la última carga. ${NOTA_DE_LOS_TIEMPOS}`],
  ['tan', 'Tan', duracion, 'low', `Tras la primera atención, lo que está Asignada (también si vuelve a la cola) o En curso, y las esperas que no son del proveedor ni del cliente. ${NOTA_DE_LOS_TIEMPOS}`],
  ['tesc', 'Tesc', duracion, 'low', `Tras la primera atención, lo que está en Pendiente de proveedor externo (un tercero: desarrollo, proveedor…). ${NOTA_DE_LOS_TIEMPOS}`, 'es:1'],
  ['tpc', 'Tpc', duracion, null, `Tras la primera atención, lo que está en Pendiente de cliente: esperando una acción o una respuesta del centro o del cliente. Sin color: no depende solo del equipo. ${NOTA_DE_LOS_TIEMPOS}`],
  ['mttr', 'MTTR', duracion, 'low', `De lo recibido en el periodo: (TTR de las resueltas + lo que llevan abiertas las que siguen abiertas) / cuántas son. Es la suma de Tatt, Tan, Tesc y Tpc. ${NOTA_DEL_HORARIO}`],
  ['idmttr', 'IDMTTR', duracionConSigno, 'low', `El impacto en el MTTR de las que siguen abiertas: la suma de (su edad − MTTR) / N, con el MTTR y N de lo recibido en el periodo. Positivo, lo suben; negativo, lo bajan. ${NOTA_DEL_HORARIO}`, FILTRO_DE_ABIERTAS],
];
