import { enPorcentaje, numero } from '../compartido/ayudantes-formato.js';
import { DIAS_PARA_VIEJA } from '../compartido/constantes-reglas.js';

export const PLURALES = { CRITICAL: 'Críticas', HIGH: 'Altas', MEDIUM: 'Medias', LOW: 'Bajas' };
export const TARJETAS = ['SGA', 'SISU', 'PRIO', 'Sin tarjeta'];
export const NOMBRES_POR_DIA = { '% cerrado en el mes': '% cerrado el mismo día', 'De meses anteriores': 'De días anteriores' };
export const DESPUES_DEL_PERIODO = 'Después del periodo, hasta hoy';
export const FLUJO = [['res', 'Resueltas', 'mt-fl-res'], ['ven', 'Pendiente (proveedor)', 'mt-dn-prov'], ['cli', 'Pendiente (cliente)', 'mt-dn-cli']];
export const VISTAS = [['flow', 'Entrantes vs atendidas entrantes', 'Entrantes frente a atendidas entrantes'], ['flowAll', 'Entrantes vs atendidas totales', 'Entrantes frente a atendidas totales']];
export const MISMO_DIA = 'Cada día, lo que entró y, al lado, cuánto de eso se atendió el mismo día en que entró: pasó a Resuelta, a Pendiente de proveedor o a Pendiente de cliente (cada incidencia, una vez, en lo más avanzado: resuelta, luego proveedor, luego cliente).';
export const DEL_BACKLOG = 'Las que entraron antes y ese día se resolvieron o pasaron a Pendiente de proveedor o de cliente (una vez por incidencia y día).';
export const GRUPOS_DEL_LIBRO = [['Lo recibido ese mes', 4], ['Lo que pasó en el mes', 5]];
export const LIBRO = [
  ['Recibidas', (s) => numero(s.in), 'Incidencias abiertas en ese mes (o día).'],
  ['% cerrado en el mes', (s) => (s.in ? enPorcentaje(s.same / s.in, 1) : '—'), 'De las recibidas en ese mes, las que se cerraron antes de acabar el mismo mes. Se puede comparar entre meses: cuanto más bajo, más se queda para después.'],
  ['% cerrado hasta hoy', (s) => (s.in ? enPorcentaje(s.closed / s.in, 1) : '—'), 'De las recibidas en ese mes, las que ya están resueltas, cerradas o canceladas hoy. En los meses pasados tiende al 100 %.'],
  ['Por cerrar', (s) => numero(s.still), 'De las recibidas en ese mes, las que siguen sin resolver hoy. Su total es el backlog del periodo.'],
  ['Resueltas', (s) => numero(s.out), 'Lo que se resolvió dentro de ese mes (o día), se abriera cuando se abriera dentro del periodo.'],
  ['De meses anteriores', (s) => numero(s.prev), 'De las resueltas en el mes, las que se abrieron en un mes anterior: el esfuerzo que se va en sacar backlog.'],
  ['Saldo', (s) => `${s.out - s.in > 0 ? '+' : ''}${numero(s.out - s.in)}`, 'Resueltas menos recibidas en el mes: en positivo, la pila baja; en negativo, crece.'],
  ['Pendientes al cierre', (s) => numero(s.open), 'De lo recibido desde el inicio del periodo, lo que seguía abierto al acabar el mes (o el día).'],
  [`Con más de ${DIAS_PARA_VIEJA} días`, (s) => numero(s.old), `De las pendientes al cierre, las que ya llevaban más de ${DIAS_PARA_VIEJA} días abiertas: si sube, el backlog envejece.`],
];
export const LIBRO_COMPARANDO = {
  co: [['Lo recibido ese mes', [
    ['Recibidas', (s) => s.in, 'n', null, 'Incidencias abiertas en ese mes.'],
    ['% cerrado en el mes', (s) => (s.in ? s.same / s.in : null), 'p', 'high', 'De las recibidas en ese mes, las cerradas antes de acabar el mismo mes.'],
    ['% cerrado hasta hoy', (s) => (s.in ? s.closed / s.in : null), 'p', 'high', 'De las recibidas en ese mes, las que ya están resueltas, cerradas o canceladas hoy.']]],
  ['Lo que pasó en el mes', [
    ['Resueltas por cada 100 recibidas', (s) => (s.in ? s.out / s.in * 100 : null), 'n', 'high', 'Más de 100: se resolvió más de lo que entró y la pila bajó; menos de 100, creció.'],
    ['% de meses anteriores', (s) => (s.out ? s.prev / s.out : null), 'p', 'warn', 'De lo resuelto en el mes, lo que se abrió en un mes anterior: el esfuerzo en sacar backlog.'],
    [`% pendientes con más de ${DIAS_PARA_VIEJA} días`, (s) => (s.open ? s.old / s.open : null), 'p', 'low', `De lo pendiente al acabar el mes, lo que ya llevaba más de ${DIAS_PARA_VIEJA} días abierto: si sube, el backlog envejece.`]]]],
  pp: [['Lo recibido ese mes', [
    ['Recibidas', (s) => s.in, 'v', null, 'Incidencias abiertas en ese mes.'],
    ['% cerrado en el mes', (s) => (s.in ? s.same / s.in : null), 'p', 'high', 'De las recibidas en ese mes, las cerradas antes de acabar el mismo mes.']]],
  ['Lo que pasó en el mes', [
    ['Resueltas', (s) => s.out, 'v', 'high', 'Lo resuelto en el mes, se abriera cuando se abriera.'],
    ['De meses anteriores', (s) => s.prev, 'v', 'warn', 'De lo resuelto en el mes, lo que se abrió en un mes anterior.'],
    ['Pendientes al cierre', (s) => s.open, 'v', null, 'Lo que seguía abierto al acabar el mes.'],
    [`Con más de ${DIAS_PARA_VIEJA} días`, (s) => s.old, 'v', null, `De las pendientes al cierre, las que ya llevaban más de ${DIAS_PARA_VIEJA} días abiertas.`]]]],
};
