// Con qué empieza el Remedy falso: las incidencias de un CSV de la consulta de
// Remedy (la misma foto que carga la vista Issues) o las de prueba (demo.js),
// que tienen la misma forma. De cada fila salen la incidencia, sus notas de
// trabajo (WORKLOG_DETAIL) y su historial (AUDIT_DETAIL). Dominio puro.
import { entries } from '../shared/remedy-entries.js';
import { emptyData, nextId, INCIDENT, WORKLOG, AUDIT } from './remedy.js';

const GROUP = 'AYS SOPORTE';
export const COLUMNS = ['INCIDENTNUMBER', 'SUMMARY', 'NOTES', 'TAGS', 'PRIORITY', 'STATUS', 'STATUSREASON', 'ASSIGNEE', 'ASSIGNEDGROUP',
  'REPORTEDDATE', 'LASTMODIFIEDDATE', 'LASTRESOLUTIONDATE', 'CATEGORIZATIONTIER1', 'CATEGORIZATIONTIER2', 'CATEGORIZATIONTIER3',
  'RESOLUTION', 'VENDORTICKETNUMBER', 'CHILDREQUEST', 'AUDIT_DETAIL', 'WORKLOG_DETAIL'];

const orNull = (s) => (String(s ?? '').trim() === '' ? null : String(s).trim());
// IN_PROGRESS → In Progress: los valores de la consulta, como los da la API
const label = (s) => orNull(s) && s.trim().toLowerCase().split('_').map((w) => w[0].toUpperCase() + w.slice(1)).join(' ');
// «2026-10-20 09:00:00.000» (hora local de la consulta) → ISO, como las fechas de la API
const iso = (s) => {
  const d = orNull(s) && new Date(s.trim().replace(' ', 'T'));
  return d && !Number.isNaN(d.getTime()) ? d.toISOString() : null;
};

const toIncident = (r, requestId) => ({
  'Request ID': requestId,
  'Incident Number': r.INCIDENTNUMBER.trim(),
  Description: orNull(r.SUMMARY),
  'Detailed Decription': orNull(r.NOTES),   // así se llama en Helix
  Tags: orNull(r.TAGS),
  Priority: label(r.PRIORITY),
  Status: label(r.STATUS),
  Status_Reason: orNull(r.STATUSREASON),
  Assignee: orNull(r.ASSIGNEE),
  'Assigned Group': orNull(r.ASSIGNEDGROUP),
  'Reported Date': iso(r.REPORTEDDATE),
  'Last Modified Date': iso(r.LASTMODIFIEDDATE),
  'Last Resolved Date': iso(r.LASTRESOLUTIONDATE),
  'Categorization Tier 1': orNull(r.CATEGORIZATIONTIER1),
  'Categorization Tier 2': orNull(r.CATEGORIZATIONTIER2),
  'Categorization Tier 3': orNull(r.CATEGORIZATIONTIER3),
  Resolution: orNull(r.RESOLUTION),
  'Vendor Ticket Number': orNull(r.VENDORTICKETNUMBER),
  'Child Request': orNull(r.CHILDREQUEST),
});

// add(fila) por cada fila del CSV (solo cuentan las del grupo); build() → data
export const createSeed = ({ group = GROUP } = {}) => {
  const data = emptyData();
  let checked = false;
  const add = (r) => {
    if (!checked) {
      const missing = COLUMNS.filter((c) => !(c in r));
      if (missing.length) throw new Error(`Ese CSV no es el de la consulta de incidencias: le falta ${missing.join(', ')}.`);
      checked = true;
    }
    if (String(r.ASSIGNEDGROUP).trim() !== group) return;
    const incident = toIncident(r, nextId(data, INCIDENT));
    const number = incident['Incident Number'];
    data.incidents.push(incident);
    for (const e of entries(r.WORKLOG_DETAIL)) {
      data.worklogs.push({
        'Work Log ID': nextId(data, WORKLOG), 'Incident Number': number, 'Work Log Type': 'General Information', Description: null,
        'Detailed Description': e.text.trim(), 'View Access': 'Internal', 'Work Log Submitter': e.who.trim(), 'Submit Date': iso(e.at),
      });
    }
    for (const e of entries(r.AUDIT_DETAIL)) {
      data.audit.push({
        'Request ID': nextId(data, AUDIT), 'Original Request ID': incident['Request ID'], 'Incident Number': number,
        'Fields Changed': e.text.split(':')[0].trim(), Log: e.text.trim(), User: e.who.trim(), 'Create Date': iso(e.at),
      });
    }
  };
  const build = () => {
    if (!data.incidents.length) throw new Error(`Ese CSV no tiene incidencias del grupo ${group}.`);
    return data;
  };
  return { add, build };
};

export const seedOf = (rows, options) => {
  const seed = createSeed(options);
  rows.forEach(seed.add);
  return seed.build();
};
