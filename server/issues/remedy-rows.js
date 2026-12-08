// De Remedy (su API REST de Helix) a las filas de la consulta que ya entiende
// SIA (snapshot.js, issue.js): así la foto que sale de Remedy se mide igual
// que la del CSV. Dominio puro.
//
// - Los valores de Helix se escriben como en la consulta: «In Progress» →
//   IN_PROGRESS, «High» → HIGH.
// - Las fechas ISO de la API, en la hora local de la consulta
//   («2026-12-01 09:00:00.000»).
// - Las notas de trabajo y el historial, como WORKLOG_DETAIL y AUDIT_DETAIL:
//   «fecha - quién - texto» separadas por « | », en el orden de la consulta: las
//   notas, de la más reciente a la más antigua; el historial, al revés.
// - La categoría (CATEGORIZATIONTIER*) es la de producto (la del centro), como en la
//   consulta. Además van el nombre de producto y la categoría operacional (una sola,
//   que Remedy guarda en su nivel 3), que la consulta no trae (issue.js, categorization).
import { GROUP } from './snapshot.js';

const pad = (n, w = 2) => String(n).padStart(w, '0');
export const localTime = (iso) => {
  const d = iso ? new Date(iso) : null;
  if (!d || Number.isNaN(d.getTime())) return '';
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}:${pad(d.getSeconds())}.${pad(d.getMilliseconds(), 3)}`;
};
const upper = (s) => String(s || '').trim().toUpperCase().replace(/\s+/g, '_');
const text = (s) => String(s ?? '').trim();

// Los campos que lee la foto de cada formulario (toRow y las relaciones): pedir solo estos aligera cada respuesta
export const READ_FIELDS = {
  incident: ['Incident Number', 'Description', 'Detailed Decription', 'TAGS', 'Priority', 'Status', 'Status_Reason', 'Assignee',
    'Assigned Group', 'Reported Date', 'Last Modified Date', 'Last Resolved Date', 'Product Categorization Tier 1',
    'Product Categorization Tier 2', 'Product Categorization Tier 3', 'Product Name', 'Categorization Tier 3', 'Service Type',
    'Resolution', 'Vendor Ticket Number', 'Child Request'],
  worklog: ['Incident Number', 'Submit Date', 'Work Log Submitter', 'Detailed Description'],
  audit: ['Incident Number', 'Create Date', 'User', 'Log'],
  association: ['Request ID01', 'Request ID02'],
};

// [{ at, who, text }] → «fecha - quién - texto | …», por fecha (newest: la más reciente primero)
const detail = (list, newest) => list
  .filter((e) => e.at)
  .sort((a, b) => (newest ? b.at.localeCompare(a.at) : a.at.localeCompare(b.at)))
  .map((e) => `${localTime(e.at)} - ${text(e.who)} - ${text(e.text)}`)
  .join(' | ');

// Las incidencias del grupo abiertas y las resueltas desde `since` (ISO): lo que mide la foto
export const incidentsQuery = (since, group = GROUP) =>
  `'Assigned Group' = "${group}" AND ('Status' < "Resolved" OR 'Last Resolved Date' >= "${since}")`;

// Las del grupo cambiadas desde `since` (ISO): lo que relee la recarga incremental
export const changedQuery = (since, group = GROUP) => `'Assigned Group' = "${group}" AND 'Last Modified Date' >= "${since}"`;

// Las del grupo resueltas o cerradas desde `since` (ISO): los antecedentes que se pueden buscar
export const doneQuery = (since, group = GROUP) =>
  `'Assigned Group' = "${group}" AND ('Status' = "Resolved" OR 'Status' = "Closed") AND 'Last Resolved Date' >= "${since}"`;

// Las notas, el historial o las relaciones de varias incidencias, de una vez (field: el campo con su número)
export const byNumbers = (numbers, field = 'Incident Number') => numbers.map((n) => `'${field}' = "${n.replace(/"/g, '""')}"`).join(' OR ');

// incident, worklogs y audit: los values de HPD:IncidentInterface, HPD:WorkLog y HPD:HelpDesk_AuditLogSystem;
// family: su recurrencia en Remedy, { parent: INC… | '', children: [INC…] } (PARENT y CHILDREN)
export const toRow = (incident, worklogs = [], audit = [], family = { parent: '', children: [] }) => {
  const v = (f) => text(incident[f]);
  const tier = (n) => v(`Product Categorization Tier ${n}`);
  return {
    INCIDENTNUMBER: v('Incident Number'),
    SUMMARY: v('Description'),
    NOTES: v('Detailed Decription'),
    TAGS: v('TAGS'),
    PRIORITY: upper(incident.Priority),
    STATUS: upper(incident.Status),
    STATUSREASON: v('Status_Reason'),
    ASSIGNEE: v('Assignee'),
    ASSIGNEDGROUP: v('Assigned Group'),
    REPORTEDDATE: localTime(incident['Reported Date']),
    LASTMODIFIEDDATE: localTime(incident['Last Modified Date']),
    LASTRESOLUTIONDATE: localTime(incident['Last Resolved Date']),
    CATEGORIZATIONTIER1: tier(1),
    CATEGORIZATIONTIER2: tier(2),
    CATEGORIZATIONTIER3: tier(3),
    PRODUCTTIER1: v('Product Categorization Tier 1'),
    PRODUCTTIER2: v('Product Categorization Tier 2'),
    PRODUCTTIER3: v('Product Categorization Tier 3'),
    PRODUCTNAME: v('Product Name'),
    OPERATIONAL: v('Categorization Tier 3'),
    SERVICETYPE: v('Service Type'),
    PARENT: family.parent || '',
    CHILDREN: family.children.join('|'),   // el tipo del ticket (incidencia o petición), que la consulta no trae
    RESOLUTION: v('Resolution'),
    VENDORTICKETNUMBER: v('Vendor Ticket Number'),
    CHILDREQUEST: v('Child Request'),
    LINKREMEDY: '',
    AUDIT_DETAIL: detail(audit.map((a) => ({ at: a['Create Date'], who: a.User, text: a.Log })), false),
    WORKLOG_DETAIL: detail(worklogs.map((w) => ({ at: w['Submit Date'], who: w['Work Log Submitter'], text: w['Detailed Description'] })), true),
  };
};
