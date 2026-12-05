import { aVigilar } from './ayudantes-vigilar.js';
import { corona } from './ayudantes-corona.js';
import { mesAMes } from './ayudantes-mes-a-mes.js';
import { ultimoMes } from './ayudantes-ultimo-mes.js';

export const pintarResumen = (t, filas) => {
  const { m } = t, P = m.bySide(m.today()).map((l) => l.filter((i) => m.OPEN[i] && m.C.rep[i] < m.S.d1));
  return t.grid(corona(t, P), aVigilar(t, P), ultimoMes(t, filas, P), mesAMes(t));
};
