import { duracion } from '../compartido/ayudantes-formato.js';

export const PARTES = [
  ['asig', 'Asignada', [1, 2], 'En Asignada: sin tocar o devueltas a la cola.'],
  ['prov', 'Pendiente (proveedor)', [3], 'En Pendiente por una acción de un tercero (desarrollo, proveedor…).'],
  ['cli', 'Pendiente (cliente)', [4], 'En Pendiente por una acción o respuesta del centro o del cliente.'],
  ['curso', 'En curso', [0], 'Alguien está trabajando en ellas.'],
  ['otro', 'Pendiente (otro motivo)', [5], 'En Pendiente con otro motivo o sin motivo informado.'],
].map(([cls, label, sits, tip]) => ({ cls, label, sits, tip, f: sits.map((k) => `sit:${k}`).join('|') }));
export const NOTA_DEL_IDMTTR = 'IDMTTR, el impacto en el MTTR de estas incidencias abiertas: la suma de (su edad − MTTR) / N, con el MTTR del conjunto = (TTR de las resueltas + edad de las abiertas) / N y N = resueltas + abiertas (todo lo cargado, con los filtros de arriba). Positivo, lo suben; negativo, lo bajan.';
export const OBJETIVO_DE_MTTR = 69 * 60;
export const AYUDA_DE_LOS_MESES = `Los meses en los que se abrió algo que sigue abierto. Abiertas: cuántas de ese mes siguen abiertas. MTTR: de todo lo recibido en ese mes, (TTR de las resueltas + lo que llevan abiertas las que siguen abiertas) / cuántas son; en verde por debajo de ${duracion(OBJETIVO_DE_MTTR)} y en rojo por encima.`;
export const DIAS_SIN_CAMBIOS = 5;
export const FILTRO_DE_VIEJAS = 'age:3|age:4';
export const FILTRO_DE_REABIERTAS = 'q:0';
export const AYUDA_DE_REABIERTAS = 'Volvieron de Resuelta a abierta: la resolución no le sirvió al centro.';
export const MAL_ESCALADA = 2097152;
export const FILTRO_DE_MAL_ESCALADAS = 'mx:1';
export const AYUDA_DE_MAL_ESCALADAS = 'Algún Jira suyo se descartó o pasó de un equipo a otro (de proyecto o de equipo asignado): se escaló a quien no era.';
export const AYUDAS_DE_SITUACION = ['Alguien está trabajando en ellas.', 'En Asignada y sin ningún movimiento desde que se abrieron: nadie las ha mirado.',
  'En Asignada, pero ya se trabajaron: pasaron por En curso o Pendiente, o tienen ticket de tercero. Están paradas en la cola.',
  'En Pendiente por una acción de un tercero (desarrollo, proveedor…).',
  'En Pendiente por una acción o respuesta del centro o del cliente.', 'En Pendiente con otro motivo o sin motivo informado.'];
export const GRUPOS_DE_SITUACION = [['En curso', [0], 'Alguien está trabajando en ellas.'], ['Asignada', [1, 2], 'En Asignada: sin tocar o devueltas a la cola.'],
  ['Pendiente de cliente', [4], 'En Pendiente por una acción o respuesta del centro o del cliente.'],
  ['Pendiente proveedor externo', [3], 'En Pendiente por una acción de un tercero (desarrollo, proveedor…).'],
  ['Pendiente (otro motivo)', [5], 'En Pendiente con otro motivo o sin motivo informado.']];
export const TARJETAS = ['SGA', 'SISU', 'PRIO'];
export const PASOS = [['day', 'Días', 'cada día', 'al día'], ['week', 'Semanas', 'cada semana', 'a la semana'], ['month', 'Meses', 'cada mes', 'al mes']];
export const DE_UN_LADO = { ancho: 900, alto: 1.3 };
export const COMPARANDO = { ancho: 1240, alto: 0.65 };
