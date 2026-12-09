import { esc } from '../../ui/html.js';
import { duracion, numero } from '../compartido/ayudantes-formato.js';
import { mediaORaya } from './ayudantes-formato.js';
import { variacion } from './ayudantes-jira.js';
import { JIRA_MAX, TIEMPOS_DE_JIRA } from './constantes.js';

const boton = (o, elegidos, lleno, modo) => {
  const on = elegidos.includes(o.k);
  return `<button class="mt-jc-opt ${on ? 'mt-on' : ''}" data-jc="${o.k}" aria-pressed="${on}" title="${esc(o.label)}: ${numero(o.n)} ${modo.nombre}. Clic: solo este (otra vez, quitarlo). Ctrl+clic: añadirlo${lleno && !on ? ` (ya hay ${JIRA_MAX}: el máximo)` : ''}.">${esc(o.label)} <b>${numero(o.n)}</b></button>`;
};

const fila = ([clave, titulo], base, en) => (b) => {
  const t = b.times[clave], cambio = b.global ? null : variacion(t.avg, base);
  const frente = !cambio || t.avg === base ? '' : `\n${cambio.text} frente a la media global (${duracion(base)})`;
  const abierto = clave === 'tes' && b.times.jiraOpen ? `\n${numero(b.times.jiraOpen)} con su Jira aún abierto: su Tesc llega hasta hoy` : '';
  const ayuda = `${b.label}\n${titulo}: ${t.avg == null ? 'sin dato' : duracion(t.avg)}\nDe ${numero(t.n)} incidencias${frente}${abierto}`;
  return `<div class="mt-jc-row" data-tip="${esc(ayuda)}"><span class="mt-jc-x ${b.global ? 'mt-jc-gx' : ''}">${esc(b.label.replace(/^[A-Z]+ · /, ''))}</span>
          <span class="mt-jc-track">${t.avg == null ? '' : `<i class="${b.global ? 'mt-jc-global' : 'mt-c0'}" style="width:${en(t.avg)}%"></i>`}${base == null ? '' : `<span class="mt-jc-line" style="left:${en(base)}%"></span>`}</span>
          <span class="mt-jc-v">${mediaORaya(t)}</span><span class="mt-jc-d ${cambio?.cls || ''}">${cambio?.text || ''}</span></div>`;
};

const panel = (global, mostrados) => (tiempo) => {
  const [clave, titulo, ayuda] = tiempo, barras = [{ label: 'Media global', times: global, global: true }, ...mostrados];
  const max = Math.max(...barras.map((b) => b.times[clave].avg || 0)) || 1, en = (v) => (v / max * 100).toFixed(2);
  return `<div class="mt-jc-panel"><h4 data-tip="${esc(ayuda)}">${titulo}</h4><div class="mt-jc-plot">${barras.map(fila(tiempo, global[clave].avg, en)).join('')}</div></div>`;
};

const filtrando = (elegidos) => (elegidos.length ? `<p class="mt-jc-on">Pestaña filtrada por ${elegidos.length === 1 ? 'este proyecto' : `estos ${elegidos.length} proyectos`}: las cifras de arriba, los proyectos, los malos escalados y la sábana. <button class="mt-jc-clear" data-jc-clear>Quitar filtro</button></p>` : '');

export const tarjetaDeProyectos = (t, { options, picked, shown, global }, modo) => {
  const { card } = t.ch;
  if (!options.length) return card('Proyectos Jira frente a la media', `<p class="mt-mut mt-small">Nada escalado a Jira${modo.yActivo} con estos filtros.</p>`, { span: 's12' });
  const lleno = picked.length >= JIRA_MAX, selector = `<div class="mt-jc-opts">${options.map((o) => boton(o, picked, lleno, modo)).join('')}</div>`;
  return card('Proyectos Jira frente a la media', `${selector}${filtrando(picked)}<div class="mt-jc-panels">${[...TIEMPOS_DE_JIRA, ['total', ...modo.total]].map(panel(global, shown)).join('')}</div>`, { span: 's12',
    sub: `Los tiempos medios de todo lo escalado a Jira y ${modo.comoSigue}. Pincha un proyecto para ver su barra y filtrar por él el resto de la pestaña; otro clic lo quita. Con Ctrl+clic, se añaden varios, hasta ${JIRA_MAX}. Cada gráfica, a su escala, con el tiempo de las incidencias que tienen ese dato.` });
};
