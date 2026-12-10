import { esc } from '../../ui/html.js';
import { cifrasDeEscalados } from './ayudantes-cifras.js';
import { tarjetaDeProyectos } from './ayudantes-comparativa.js';
import { desgloseDeTiempos } from './ayudantes-desglose.js';
import { malosEscalados } from './ayudantes-malos.js';
import { selectorDeModo } from './ayudantes-selectores.js';
import { FILTRO_DE_SITUACION, FILTRO_SIN_JIRA } from './constantes.js';

export const pintarEscalados = (t, A, { modo, comparativa, sinJira, cuenta, esMala, lista, malas, base }, nota) => {
  const { m, ui } = t;
  const arriba = [t.ask('escalados', false), ui.periodOnly ? '' : selectorDeModo(m, modo), nota, !modo.ahora && m.anySel('sit') ? FILTRO_DE_SITUACION : '',
    cifrasDeEscalados(t, { lista, A, base, sinJira }, modo), ui.escNoJira ? FILTRO_SIN_JIRA : '', tarjetaDeProyectos(t, comparativa, modo), desgloseDeTiempos(t, { A, cuenta, elegidos: comparativa.picked }, modo)];
  return t.grid(...arriba, t.ch.card('Malos escalados', malosEscalados(m, modo.filas(t, A, 'mb').filter(esMala), malas, modo), { span: 's12', tip: `${modo.malasSon} con algún ticket que se descartó en Jira o pasó de un equipo a otro: se escaló a quien no era. A la izquierda, cada cambio de equipo; clic para filtrar. A la derecha, sus incidencias.` }));
};

export const avisoDeQueNoCompara = (t) => `<p class="mt-note">Esta pestaña no compara: se ve solo ${esc(t.name(0))}.</p>`;
