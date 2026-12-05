import { createCommon } from './tabs/common.js';
import { entradaTab } from './tabs/entrada.js';
import { escaladosTab } from './tabs/escalados.js';
import { turnosTab } from './tabs/turnos.js';
import { pendingTab } from './tabs/pending.js';
import { rendimientoTab } from './tabs/rendimiento.js';

export { TABS } from './tabs/common.js';

// En estas pestañas, las tablas solo filtran al pinchar su cabecera de fila (el mes, la prioridad, el módulo…), no sus
// cifras: a cada celda (td) se le quita su filtro, y el de una fila entera pasa a su primera celda (la de su nombre).
const HEADER_ONLY = ['sla', 'slaq'];
export const headerOnly = (html) => html
  .replace(/<td([^>]*?) data-f2?="[^"]*"([^>]*)>/g, (_, a, b) => `<td${a}${b}>`.replace(/\bmt-clkc?\b/g, ''))
  .replace(/<tr([^>]*?) class="mt-clk ?([^"]*)"([^>]*?) (data-f2?="[^"]*")([^>]*)>(\s*)<(th|td)([^>]*)>/g, (_, a, cls, b, f, c, sp, cell, attrs) => {
    const own = /class="/.test(attrs) ? attrs.replace(/class="/, 'class="mt-clk ') : `${attrs} class="mt-clk"`;
    return `<tr${a}${cls.trim() ? ` class="${cls.trim()}"` : ''}${b}${c}>${sp}<${cell}${own} ${f}>`;
  });

export const createTabs = (m, ch, ui, pestanas) => {
  const t = createCommon(m, ch, ui);
  const resumen = pestanas.resumen(t), periodos = pestanas.periodos(t);
  const VIEWS = { resumen: (A, opts) => (opts.vsPeriod ? periodos(opts.vsPeriod) : resumen(A)), backlog: pestanas.backlog(t), entrada: entradaTab(t), modulos: pestanas.modulos(t),
    resolucion: pestanas.resolucion(t), tiempos: pestanas.tiempos(t), cliente: pestanas.cliente(t), escalados: escaladosTab(t), sla: pestanas.sla(t), calidad: pendingTab(t, 'calidad'),
    ia: pestanas.ia(t), turnos: turnosTab(t), rendimiento: rendimientoTab(t) };
  // Las que van juntas (Servicio), una debajo de otra: SLA y calidad (SLAs y Calidad)
  VIEWS.slaq = (A, opts) => VIEWS.sla(A, opts) + VIEWS.calidad(A, opts);
  // picks: los selectores comunes de la barra de arriba (SISU o SGA y la prioridad: tabs/common.js)
  // live (la vista de Métricas, no un informe): las explicaciones, en tooltips (ui.subTips; charts.js, card)
  const render = (tab, A, opts = {}) => {
    const was = ui.subTips; ui.subTips = !!opts.live;
    try { const html = VIEWS[tab](A, opts); return opts.live && HEADER_ONLY.includes(tab) ? headerOnly(html) : html; } finally { ui.subTips = was; }
  };
  return { render, picks: () => t.filterPicks() };
};
