import { barrasDeLasQueMas, barrasPorAntiguedad, barrasPorPrioridad } from './ayudantes-barras.js';
import { cabecera } from './ayudantes-cabecera.js';
import { graficaDeBarras } from './ayudantes-grafica-de-barras.js';
import { LAS_QUE_MAS } from './constantes.js';

export const tarjetaDeAntiguedad = (t, sd, listas, span) => (j) => t.ch.card(`${cabecera(sd, j)}Antigüedad de lo abierto`, graficaDeBarras(t, barrasPorAntiguedad(t.m, listas[j]), sd.ks[j], 'abiertas'),
  { span, tip: 'Lo abierto ahora que se abrió hasta el final del periodo, por los días que lleva abierto. Clic en una barra para filtrar.' });

export const tarjetaDePrioridad = (t, sd, listas, span) => (j) => t.ch.card(`${cabecera(sd, j)}Recibidas por prioridad`, graficaDeBarras(t, barrasPorPrioridad(t.m, listas[j]), sd.ks[j], 'recibidas'),
  { span, tip: 'Lo recibido en el periodo, por prioridad. Clic en una barra para filtrar.' });

export const tarjetaDeLasQueMas = (t, sd, dim, listas, [titulo, que]) => (j) => t.ch.card(`${cabecera(sd, j)}${titulo}`, graficaDeBarras(t, barrasDeLasQueMas(t.m, dim, listas[j]), sd.ks[j], 'recibidas'),
  { span: 's6', tip: `Lo recibido en el periodo, por ${que}: los ${LAS_QUE_MAS} con más incidencias. Clic en una barra para filtrar.` });
