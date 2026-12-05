export const ESCALADA = 131072;
export const MAL_ESCALADA = 262144;
export const JIRA_ABIERTO = 524288;
export const CERRADA_ANTES_QUE_JIRA = 1048576;
export const ANTERIOR = -2;
export const VISIBLE = 0.08;
export const LOS_PRIMEROS = 15;
export const DESGLOSES = [['mo', 'Módulo', 'Por módulo', 'módulos', 'Qué módulo nos ocupa más'], ['ce', 'Centro', 'Por centro', 'centros', 'Qué centro nos ocupa más']];
export const PARTES = [['En cola', 'pp0'], ['En curso', 'pp1'], ['Esperando al centro', 'pp2'], ['Esperando a terceros', 'pe1'], ['Otras esperas', 'pp3']];
export const LEYENDA_DE_LOS_TRAMOS = `<div class="mt-legend">${PARTES.map(([l, cls]) => `<span><i class="mt-svc-${cls}"></i>${l}</span>`).join('')}</div>`;
export const HASTA = ' Hasta escalar: de la apertura al primer Jira creado después (THesc).';
export const FASES = [
  ['esc', 'Escaladas', [['En cola', `En Asignada, y lo de antes del primer cambio de estado.${HASTA}`, 'pp0'], ['En curso (Tan)', `En In Progress.${HASTA}`, 'pp1'],
    ['Esperando al centro (Tpc)', `En Pendiente esperando al centro o al cliente.${HASTA}`, 'pp2'],
    ['Escalada (Tesc)', 'Del Jira más antiguo, también los Discarded, a la resolución del Jira de solución final; y, antes de abrir el Jira, lo que estuvo en Pendiente por otro motivo o de un tercero: pueden ser otros escalados sin Jira.', 'pe1'],
    ['Cierre en Remedy (Tcr)', 'De la resolución del Jira de solución final a la resolución en Remedy.', 'pe2']]],
  ['plain', 'Sin escalar', [['En cola', 'En Asignada, y lo de antes del primer cambio de estado.', 'pp0'], ['En curso (Tan)', 'En In Progress.', 'pp1'],
    ['Esperando al centro (Tpc)', 'En Pendiente esperando al centro o al cliente.', 'pp2'], ['Otras esperas', 'En Pendiente por otro motivo.', 'pp3']]],
];
export const FUERA = [['previous', 'ligadas a un ticket previo'], ['bad', 'sin Jira válido'], ['jiraOpen', 'cerradas con el Jira abierto'],
  ['early', 'cerradas en Remedy antes que su Jira'], ['none', 'sin datos de Jira']];
export const NOTA_DE_LAS_RESUELTAS = 'De media por resuelta, cada tramo en el orden en que pasa (en las escaladas, lo de antes de abrir el Jira, por estados, como en las que no se escalan; sus otras esperas, con el escalado); la barra entera es su tiempo de resolución medio. Escalada: estuvo en Pendiente con motivo Third Party Vendor Action Reqd; solo cuentan las que tienen sus tres tiempos de Jira, con los tickets creados entre su apertura y su cierre (las notas citan también tickets de otras incidencias). Las dos barras, en la misma escala. Pasa el ratón por un tramo para ver su detalle.';
export const NOTA_DE_LAS_ABIERTAS = 'De media por incidencia abierta, lo que llevan hasta la última carga en cada tramo, en el orden en que pasa; la barra entera es lo que llevan abiertas de media. En las escaladas, lo escalado llega hasta hoy si su Jira sigue sin resolver y, si ya está resuelto, el último tramo es lo que lleva sin cerrarse en Remedy (Tesc-r). Las dos barras, en la misma escala. Pasa el ratón por un tramo para ver su detalle.';
