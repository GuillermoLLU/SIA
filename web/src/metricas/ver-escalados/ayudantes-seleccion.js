import { mttrDe } from '../compartido/ayudantes-mttr.js';
import { comparativaJira } from './ayudantes-jira.js';
import { MAL_ESCALADA } from './constantes.js';
import { ABIERTAS, DEL_PERIODO } from './constantes-modos.js';
import { sinClave } from '../compartido/ayudantes-claves.js';

export const seleccionDeEscalados = (t, A) => {
  const { m, ui } = t, modo = !ui.periodOnly && ui.escNow ? ABIERTAS : DEL_PERIODO;
  const comparativa = comparativaJira(m, modo.filas(t, A, 'vp').filter((i) => modo.cuenta(t, i) && !sinClave(m.C.vp[i])), ui.jiraPick);
  ui.jiraShown = comparativa.picked;
  const enLosElegidos = (i) => !comparativa.picked.length || comparativa.picked.includes(m.C.vp[i]);
  const porApertura = (a, b) => m.C.rep[a] - m.C.rep[b], esSinJira = (i) => modo.sinJira(t, i) && !m.C.vk[i];
  const sinJira = modo.filas(t, A).filter(esSinJira), solo = ui.escNoJira ? esSinJira : () => true;
  const cuenta = (i) => modo.cuenta(t, i) && enLosElegidos(i) && solo(i), esMala = (i) => modo.mala(m, i) && m.C.fl[i] & MAL_ESCALADA && enLosElegidos(i) && solo(i);
  const lista = modo.filas(t, A).filter(cuenta).sort(porApertura), malas = modo.filas(t, A).filter(esMala).sort(porApertura);
  return { modo, comparativa, sinJira, cuenta, esMala, lista, malas, base: mttrDe(m, A) };
};
