export const JIRA_MAX = 8;
export const MAL_ESCALADA = 2097152;
export const JIRA_ABIERTO = 524288;
export const REMEDY = 'https://itx.onbmc.com/arsys/servlet/ViewFormServlet?server=onbmc-s&form=HPD:Help+Desk&qual=%271000000161%27%3D%22';
export const TIEMPOS_DE_JIRA = [['the', 'THesc medio', 'De la apertura al primer Jira.'], ['tes', 'Tesc medio', 'Del Jira más antiguo a la resolución del Jira de solución o, sin resolver, a la última carga.']];
export const AGRUPAR = [['vp', 'Proyecto Jira', 'Proyectos Jira', 'por el proyecto Jira de su ticket de tercero; ITSMECOM, por su equipo asignado en Jira.', ' a Jira'],
  ['mo', 'Módulo', 'Módulos', 'por el módulo de la incidencia.', ''],
  ['ce', 'Centro', 'Centros', 'por el centro que la abrió.', '']];
export const ABIERTAS_AHORA = 'Lo escalado que sigue abierto, a fecha de la última carga: no depende de las fechas de arriba.';
export const SIN_JIRA = 'Sin ningún ticket Jira, ni en Vendor Ticket Number ni en sus notas. Pincha para filtrar por ellas la pestaña.';
export const FILTRO_DE_SITUACION = '<p class="mt-note">Hay un filtro de situación (cómo está ahora la incidencia): lo resuelto no está en ninguna, así que Histórico sale vacío. <button class="mt-jc-clear" data-only="sit:">Quitar el filtro de situación</button> o pasa a Activas.</p>';
export const FILTRO_SIN_JIRA = '<p class="mt-note">Pestaña filtrada por las Sin Jira: las cifras, los proyectos, los malos escalados y la sábana. <button class="mt-jc-clear" data-esc-nojira>Quitar filtro</button></p>';
