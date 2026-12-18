import { entries } from '../../shared/remedy-entries.js';
import { CAMBIO_DE_ESTADO, MAX_AUTOMATICA, MAX_DEL_METODO, MAX_NOTAS, RESUMEN } from './constantes.js';

export const alMinuto = (fecha) => fecha.slice(0, 16);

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
    sisu: etiquetas.includes('SISUINC'),
    prio: etiquetas.includes('PRIO'),
    reported: alMinuto(fila.REPORTEDDATE),
    modified: alMinuto(fila.LASTMODIFIEDDATE),
    resolved: alMinuto(fila.LASTRESOLUTIONDATE),
    notes: fila.NOTES,
    category: [fila.CATEGORIZATIONTIER1, fila.CATEGORIZATIONTIER2, fila.CATEGORIZATIONTIER3].filter(Boolean).join(' › '),
    module: fila.CATEGORIZATIONTIER3,
    service: fila.SERVICETYPE ?? '',
    product: { warehouse: fila.PRODUCTCATEGORIZATIONTIER1 ?? '', sga: fila.PRODUCTCATEGORIZATIONTIER2 ?? '', system: fila.PRODUCTCATEGORIZATIONTIER3 ?? '', name: fila.PRODUCTNAME ?? '' },
    resolution: fila.RESOLUTION,
    vendorTicket: fila.VENDORTICKETNUMBER,
    related: fila.CHILDREQUEST,
    link: fila.LINKREMEDY,
    changes: cambiosDeEstado(fila.AUDIT_DETAIL),
    worklog: 'WORKLOG_DETAIL' in fila ? notasDeTrabajo(fila.WORKLOG_DETAIL) : undefined,
  };
};
