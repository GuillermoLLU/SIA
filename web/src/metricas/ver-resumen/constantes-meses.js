import { decimal, duracion, enPorcentaje, numero } from '../compartido/ayudantes-formato.js';
import { NOTA_DEL_IQA, OBJETIVO_DE_MTTR } from './constantes.js';

export const FILAS_DEL_MES = [
  ['Abiertas', 'open', (x) => x, numero, 'De lo recibido en el mes, cuántas siguen abiertas ahora. Sin flecha ni color: es lo que queda de ese mes. Sin media del año fiscal.', { plain: true, noFy: true }],
  ['Entrantes', 'inc', (x) => x.n, numero, 'Las incidencias que entraron en el mes. Mejor si baja.', { better: 'low' }],
  ['Entrantes por día', 'inDay', (x) => x, decimal, 'Las que entraron en el mes, entre sus días naturales (el primero y el último del periodo, solo los suyos; el de la foto, hasta ella). Mejor si baja.', { better: 'low' }],
  ['Resueltas por día', 'resDay', (x) => x, decimal, 'Las que se resolvieron en el mes (por su fecha de resolución, se recibieran cuando se recibieran), entre sus días naturales. Mejor si sube.', { better: 'high' }],
  ['MTTR', 'mttr', (x) => x.v, duracion, `De lo recibido en el mes: (TTR de las resueltas + lo que llevan abiertas las que siguen abiertas) / cuántas son. Mejor si baja. La media del año fiscal, en verde por debajo de ${duracion(OBJETIVO_DE_MTTR)} y en rojo por encima.`, { better: 'low', target: OBJETIVO_DE_MTTR }],
  ['% dentro de SLA', 'sla', (x) => x.v, enPorcentaje, 'De lo recibido en el mes, lo que se empezó (paso a En curso) dentro del plazo de su prioridad. Mejor si sube.', { better: 'high' }],
  ['%IQA', 'iqa', (x) => x.v, enPorcentaje, NOTA_DEL_IQA, { better: 'high' }],
  ['Uso de la IA', 'ia', (x) => x.v, (v) => enPorcentaje(v, 1), 'De lo recibido en el mes, lo que tiene alguna marca de IA (en TAGS o en las notas). Mejor si sube.', { better: 'high' }],
];
export const AYUDA_DEL_MES_A_MES = 'Lo recibido cada mes del periodo elegido: el primero y el último, solo con sus días dentro de él. La flecha, frente al mes anterior: en verde si mejora, en rojo si empeora. Al final, la media del año fiscal en curso; cada cifra, en verde si es mejor que ella y en rojo si es peor. Pasa el ratón por una columna para ver cómo se calcula y por una cifra para ver la del mes anterior.';
