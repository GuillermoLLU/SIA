import { esc } from '../../ui/html.js';
import { mttrDe } from '../compartido/ayudantes-mttr.js';
import { cifrasDeEscalados } from './ayudantes-cifras.js';
import { tarjetaDeProyectos } from './ayudantes-comparativa.js';
import { desgloseDeTiempos } from './ayudantes-desglose.js';
import { comparativaJira } from './ayudantes-jira.js';
import { malosEscalados } from './ayudantes-malos.js';
import { columnasDeLaSabana } from './ayudantes-sabana.js';
import { selectorDeModo } from './ayudantes-selectores.js';
import { FILTRO_DE_SITUACION, FILTRO_SIN_JIRA, MAL_ESCALADA } from './constantes.js';
import { ABIERTAS, DEL_PERIODO } from './constantes-modos.js';

export const pintarEscalados = (t, A, nota) => {
  const { m, ui } = t, modo = !ui.periodOnly && ui.escNow ? ABIERTAS : DEL_PERIODO;
  const comparativa = comparativaJira(m, modo.filas(t, A, 'vp').filter((i) => modo.cuenta(t, i) && !t.noK(m.C.vp[i])), ui.jiraPick);
  ui.jiraShown = comparativa.picked;
  const enLosElegidos = (i) => !comparativa.picked.length || comparativa.picked.includes(m.C.vp[i]);
  const porApertura = (a, b) => m.C.rep[a] - m.C.rep[b], esSinJira = (i) => modo.sinJira(t, i) && !m.C.vk[i];
  const sinJira = modo.filas(t, A).filter(esSinJira), solo = ui.escNoJira ? esSinJira : () => true;
  const cuenta = (i) => modo.cuenta(t, i) && enLosElegidos(i) && solo(i), esMala = (i) => modo.mala(m, i) && m.C.fl[i] & MAL_ESCALADA && enLosElegidos(i) && solo(i);
  const lista = modo.filas(t, A).filter(cuenta).sort(porApertura), malas = modo.filas(t, A).filter(esMala).sort(porApertura);
  const base = mttrDe(m, A);
  ui.escSheet = { list: lista, cols: columnasDeLaSabana(base, modo) };
  const arriba = [t.ask('escalados', false), ui.periodOnly ? '' : selectorDeModo(m, modo), nota, !modo.ahora && m.anySel('sit') ? FILTRO_DE_SITUACION : '',
    cifrasDeEscalados(t, { lista, A, base, sinJira }, modo), ui.escNoJira ? FILTRO_SIN_JIRA : '', tarjetaDeProyectos(t, comparativa, modo), desgloseDeTiempos(t, { A, cuenta, elegidos: comparativa.picked }, modo)];
  return t.grid(...arriba, t.ch.card('Malos escalados', malosEscalados(m, modo.filas(t, A, 'mb').filter(esMala), malas, modo), { span: 's12', tip: `${modo.malasSon} con algún ticket que se descartó en Jira o pasó de un equipo a otro: se escaló a quien no era. A la izquierda, cada cambio de equipo; clic para filtrar. A la derecha, sus incidencias.` }));
};

export const avisoDeQueNoCompara = (t) => `<p class="mt-note">Esta pestaña no compara: se ve solo ${esc(t.name(0))}.</p>`;
