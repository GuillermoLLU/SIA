import { entries } from '../../shared/remedy-entries.js';
import { alMinuto, categorizacionDe, hijasDe, historialDeEstado, textoDe } from './ayudantes-issue.js';
import { CAMBIO_DE_ESTADO, MAX_AUTOMATICA, MAX_DEL_METODO, MAX_NOTAS, RESUMEN } from './constantes-issue.js';

export const cambiosDeEstado = (auditoria) => auditoria.split(' | ')
  .map((entrada) => entrada.match(CAMBIO_DE_ESTADO))
  .filter(Boolean)
  .map(([, cuando, antes, despues]) => [alMinuto(cuando), antes.trim(), despues.trim()]);

export const recortar = (texto) => texto.slice(0, texto.startsWith('[') ? MAX_DEL_METODO : MAX_AUTOMATICA);

export const notasDeTrabajo = (texto) => entries(texto)
  .map((entrada) => ({ completa: entrada.at.trimStart(), who: entrada.who.trim(), text: recortar(entrada.text.trim()) }))
  .sort((x, y) => x.completa.localeCompare(y.completa))
  .slice(-MAX_NOTAS)
  .map(({ completa, ...nota }) => ({ at: alMinuto(completa), ...nota }));

// Una fila de la consulta: la del CSV o la que sale de Remedy, que trae además la categorización entera, el tipo de
// servicio y su recurrencia (padre e hijas); sin esas columnas, vacías
export const issueDe = (fila) => {
  const resumen = fila.SUMMARY.match(RESUMEN);
  const etiquetas = fila.TAGS.split(';').map((etiqueta) => etiqueta.trim().split('=')[0]);
  return {
    id: fila.INCIDENTNUMBER,
    center: resumen ? resumen[1] : '',
    text: (resumen ? fila.SUMMARY.slice(resumen[0].length) : fila.SUMMARY).trim() || fila.SUMMARY,
    priority: fila.PRIORITY,
    status: fila.STATUS,
    reason: fila.STATUSREASON,
    assignee: fila.ASSIGNEE,
    group: fila.ASSIGNEDGROUP,
    tags: fila.TAGS,   // las etiquetas de Remedy tal cual: escalar a un N3 les añade ITD
    sisu: etiquetas.includes('SISUINC'),
    prio: etiquetas.includes('PRIO'),
    reported: alMinuto(fila.REPORTEDDATE),
    modified: alMinuto(fila.LASTMODIFIEDDATE),
    resolved: alMinuto(fila.LASTRESOLUTIONDATE),
    notes: fila.NOTES,
    category: [fila.CATEGORIZATIONTIER1, fila.CATEGORIZATIONTIER2, fila.CATEGORIZATIONTIER3].filter(Boolean).join(' › '),
    categorization: categorizacionDe(fila),
    serviceType: textoDe(fila.SERVICETYPE),
    resolution: fila.RESOLUTION,
    vendorTicket: fila.VENDORTICKETNUMBER,
    related: fila.CHILDREQUEST,
    parent: textoDe(fila.PARENT),
    children: hijasDe(fila.CHILDREN),
    link: fila.LINKREMEDY,
    changes: cambiosDeEstado(fila.AUDIT_DETAIL),
    history: historialDeEstado(fila.AUDIT_DETAIL, fila.STATUS),
    worklog: notasDeTrabajo(fila.WORKLOG_DETAIL),
  };
};
