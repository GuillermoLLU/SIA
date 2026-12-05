import { filasPorPrioridad, losQueMas, mesesComoFilas } from '../compartido/ayudantes-filas.js';
import { mezclaComparada } from '../compartido/ayudantes-mezcla.js';
import { cifrasDeEntrantes } from './ayudantes-cifras.js';
import { entrantesFrenteAAtendidas } from './ayudantes-evolucion.js';
import { comoFilas } from './ayudantes-filas.js';
import { tablaDelLibro } from './ayudantes-tablas.js';
import { TARJETAS } from './constantes.js';

const loQueEntra = (m, filas) => [
  { head: 'Prioridad' }, ...comoFilas(filasPorPrioridad(m)),
  { head: 'Tipo de servicio' }, ...losQueMas(m, 'sv', filas, 4),
  ...(m.CMP() ? [] : [{ head: 'Tarjeta', note: 'Una PRIO cuenta también en su SGA o SISU.' }, ...TARJETAS.map((c, k) => ({ label: c, test: (i) => m.DIMS.tj.get(i).includes(k), f: `tj:${k}` }))]),
  { head: 'Tipo de operación' }, ...losQueMas(m, 'op', filas, 7),
];

export const pintarEntrantes = (t, filas) => {
  const { m } = t, { card, matrix } = t.ch, definicion = loQueEntra(m, filas);
  const libro = card(m.daily() ? 'Día a día: lo que entra, lo que se cierra y lo que queda' : 'Mes a mes: lo que entra, lo que se cierra y lo que queda', tablaDelLibro(t, filas),
    { span: 's12', sub: m.CMP() ? '' : `«Por cerrar»: de lo recibido cada mes, lo que sigue abierto hoy; su total son las pendientes de la pestaña Backlog. Pasa el ratón por una cabecera para ver qué cuenta.${m.S.from === m.S.to ? '' : ' Clic en un mes para filtrar; con un solo mes, día a día.'}` });
  return t.grid(cifrasDeEntrantes(t, filas), entrantesFrenteAAtendidas(t), libro,
    m.CMP() ? card('Qué recibe cada uno', mezclaComparada(t, definicion, filas), { span: 's12' })
      : card('Qué entra cada mes', matrix(definicion, comoFilas(mesesComoFilas(m)), filas, { total: true, share: true, foot: { label: 'Recibidas', test: () => true }, footTop: true, corner: 'Mes de apertura →' }),
        { span: 's12', sub: 'Recibidas de cada tipo cada mes; cada bloque suma las recibidas (salvo Tarjeta, donde una PRIO cuenta dos veces). * mes incompleto. Clic en una celda para filtrar.' }));
};
