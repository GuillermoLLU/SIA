// Con qué empieza el Remedy falso: las incidencias de un CSV o las de prueba
// (demo.js). Dominio puro. Vale cualquiera de los dos CSV que tiene el equipo
// (se reconoce por su cabecera):
// - la consulta de Remedy (la misma foto que carga la vista Issues; demo.js
//   tiene su forma): de cada fila salen además sus notas de trabajo
//   (WORKLOG_DETAIL) y su historial (AUDIT_DETAIL);
// - «Incident details», lo que exporta la consola de Remedy: solo las
//   incidencias, con los valores como los da Helix y las fechas «MM/DD/AAAA,
//   hh:mm:ss AM». Sus datos de contacto (quién la abrió, su correo y teléfono)
//   no se cargan: SIA no los usa.
import { entries } from '../../shared/remedy-entries.js';
import { emptyData, nextId, catalogOf, reasonLabel, withOperationalCategories, INCIDENT, WORKLOG, AUDIT, PRODUCT_CATALOG, OPERATIONAL_CATALOG, PRODUCT_FIELDS, OPERATIONAL_FIELDS } from './remedy.js';

const GROUP = 'AYS SOPORTE';
export const COLUMNS = ['INCIDENTNUMBER', 'SUMMARY', 'NOTES', 'TAGS', 'PRIORITY', 'STATUS', 'STATUSREASON', 'ASSIGNEE', 'ASSIGNEDGROUP',
  'REPORTEDDATE', 'LASTMODIFIEDDATE', 'LASTRESOLUTIONDATE', 'CATEGORIZATIONTIER1', 'CATEGORIZATIONTIER2', 'CATEGORIZATIONTIER3',
  'RESOLUTION', 'VENDORTICKETNUMBER', 'CHILDREQUEST', 'AUDIT_DETAIL', 'WORKLOG_DETAIL'];
export const CONSOLE_COLUMNS = ['IncidentID', 'Description', 'Notes', 'Priority', 'Urgency', 'Status', 'StatusReason', 'Assignee', 'AssignedGroup',
  'IncidentType', 'ReportedSource', 'ReportedDate', 'LastModifiedDate', 'TargetDate', 'ReOpenedDate', 'ProductCategorizationTier1',
  'ProductCategorizationTier2', 'ProductCategorizationTier3', 'CategorizationTier3', 'ProductName', 'Resolution', 'VendorTicketNumber'];

const orNull = (s) => (String(s ?? '').trim() === '' ? null : String(s).trim());
// IN_PROGRESS → In Progress: los valores de la consulta, como los da la API
const label = (s) => orNull(s) && s.trim().toLowerCase().split('_').map((w) => w[0].toUpperCase() + w.slice(1)).join(' ');
const isoOf = (d) => (d && !Number.isNaN(d.getTime()) ? d.toISOString() : null);
// «2026-10-20 09:00:00.000» (hora local de la consulta) → ISO, como las fechas de la API
const iso = (s) => isoOf(orNull(s) && new Date(s.trim().replace(' ', 'T')));
// «11/29/2026, 10:54:38 AM» (hora local de la consola) → ISO
const usIso = (s) => {
  const m = orNull(s)?.match(/^(\d{1,2})\/(\d{1,2})\/(\d{4}),?\s+(\d{1,2}):(\d{2}):(\d{2})\s*([AP]M)$/i);
  if (!m) return null;
  const [, mo, d, y, h, mi, se, ampm] = m;
  const hour = (Number(h) % 12) + (ampm.toUpperCase() === 'PM' ? 12 : 0);
  return isoOf(new Date(Number(y), Number(mo) - 1, Number(d), hour, Number(mi), Number(se)));
};

// La exportación de Power BI: como la de la consulta, pero con la categorización de producto (PRODUCTCATEGORIZATION*,
// PRODUCTNAME) aparte de la operacional (CATEGORIZATIONTIER*, de la que vale su nivel 3), el tipo de ticket y las
// etiquetas en TAGS; las notas de trabajo, si las trae
export const POWERBI_COLUMNS = ['INCIDENTNUMBER', 'SUMMARY', 'NOTES', 'TAGS', 'PRIORITY', 'STATUS', 'STATUSREASON', 'ASSIGNEE', 'ASSIGNEDGROUP',
  'REPORTEDDATE', 'LASTMODIFIEDDATE', 'LASTRESOLUTIONDATE', 'CATEGORIZATIONTIER3', 'PRODUCTCATEGORIZATIONTIER1', 'PRODUCTCATEGORIZATIONTIER2',
  'PRODUCTCATEGORIZATIONTIER3', 'PRODUCTNAME', 'SERVICETYPE', 'RESOLUTION', 'VENDORTICKETNUMBER', 'AUDIT_DETAIL'];

const FORMATS = [
  {
    columns: POWERBI_COLUMNS,
    group: (r) => r.ASSIGNEDGROUP,
    incident: (r) => ({
      'Incident Number': r.INCIDENTNUMBER.trim(),
      Description: orNull(r.SUMMARY),
      'Detailed Decription': orNull(r.NOTES),
      TAGS: orNull(r.TAGS),
      Priority: label(r.PRIORITY),
      Urgency: orNull(r.URGENCY),
      Impact: orNull(r.IMPACT),
      Status: label(r.STATUS),
      Status_Reason: reasonLabel(orNull(r.STATUSREASON)),
      Assignee: orNull(r.ASSIGNEE),
      'Assigned Group': orNull(r.ASSIGNEDGROUP),
      'Service Type': label(r.SERVICETYPE),
      'Reported Source': orNull(r.REPORTEDSOURCE),
      'Reported Date': iso(r.REPORTEDDATE),
      'Last Modified Date': iso(r.LASTMODIFIEDDATE),
      'Last Resolved Date': iso(r.LASTRESOLUTIONDATE),
      'Product Categorization Tier 1': orNull(r.PRODUCTCATEGORIZATIONTIER1),
      'Product Categorization Tier 2': orNull(r.PRODUCTCATEGORIZATIONTIER2),
      'Product Categorization Tier 3': orNull(r.PRODUCTCATEGORIZATIONTIER3),
      'Product Name': orNull(r.PRODUCTNAME),
      'Categorization Tier 3': orNull(r.CATEGORIZATIONTIER3),
      Resolution: orNull(r.RESOLUTION),
      'Vendor Ticket Number': orNull(r.VENDORTICKETNUMBER),
      'Child Request': orNull(r.CHILDREQUEST),
    }),
    worklog: (r) => r.WORKLOG_DETAIL || '',
    audit: (r) => r.AUDIT_DETAIL,
  },
  {
    columns: COLUMNS,
    group: (r) => r.ASSIGNEDGROUP,
    incident: (r) => ({
      'Incident Number': r.INCIDENTNUMBER.trim(),
      Description: orNull(r.SUMMARY),
      'Detailed Decription': orNull(r.NOTES),   // así se llama en Helix
      TAGS: orNull(r.TAGS),
      Priority: label(r.PRIORITY),
      Status: label(r.STATUS),
      Status_Reason: reasonLabel(orNull(r.STATUSREASON)),
      Assignee: orNull(r.ASSIGNEE),
      'Assigned Group': orNull(r.ASSIGNEDGROUP),
      'Reported Date': iso(r.REPORTEDDATE),
      'Last Modified Date': iso(r.LASTMODIFIEDDATE),
      'Last Resolved Date': iso(r.LASTRESOLUTIONDATE),
      // la categorización de la consulta es la de producto (su nivel 1 es el centro)
      'Product Categorization Tier 1': orNull(r.CATEGORIZATIONTIER1),
      'Product Categorization Tier 2': orNull(r.CATEGORIZATIONTIER2),
      'Product Categorization Tier 3': orNull(r.CATEGORIZATIONTIER3),
      Resolution: orNull(r.RESOLUTION),
      'Vendor Ticket Number': orNull(r.VENDORTICKETNUMBER),
      'Child Request': orNull(r.CHILDREQUEST),
    }),
    worklog: (r) => r.WORKLOG_DETAIL,
    audit: (r) => r.AUDIT_DETAIL,
  },
  {
    columns: CONSOLE_COLUMNS,
    group: (r) => r.AssignedGroup,
    incident: (r) => ({
      'Incident Number': r.IncidentID.trim(),
      Description: orNull(r.Description),
      'Detailed Decription': orNull(r.Notes),
      TAGS: null,
      Priority: orNull(r.Priority),
      Urgency: orNull(r.Urgency),
      Status: orNull(r.Status),
      Status_Reason: orNull(r.StatusReason),
      Assignee: orNull(r.Assignee),
      'Assigned Group': orNull(r.AssignedGroup),
      'Service Type': orNull(r.IncidentType),
      'Reported Source': orNull(r.ReportedSource),
      'Reported Date': usIso(r.ReportedDate),
      'Last Modified Date': usIso(r.LastModifiedDate),
      'Last Resolved Date': null,
      'Target Date': usIso(r.TargetDate),
      'Re-Opened Date': usIso(r.ReOpenedDate),
      'Product Categorization Tier 1': orNull(r.ProductCategorizationTier1),
      'Product Categorization Tier 2': orNull(r.ProductCategorizationTier2),
      'Product Categorization Tier 3': orNull(r.ProductCategorizationTier3),
      'Categorization Tier 3': orNull(r.CategorizationTier3),
      'Product Name': orNull(r.ProductName),
      Resolution: orNull(r.Resolution),
      'Vendor Ticket Number': orNull(r.VendorTicketNumber),
    }),
    worklog: () => '',
    audit: () => '',
  },
];

// add(fila) por cada fila del CSV (solo cuentan las del grupo); build() → data
export const createSeed = ({ group = GROUP } = {}) => {
  const data = emptyData();
  let format = null;
  const add = (r) => {
    if (!format) {
      format = FORMATS.find((f) => f.columns.every((c) => c in r));
      if (!format) {
        const missing = COLUMNS.filter((c) => !(c in r));
        throw new Error(`Ese CSV no es ni el de la consulta de incidencias (le falta ${missing.join(', ')}), ni la exportación de Power BI, ni el «Incident details» de la consola de Remedy.`);
      }
    }
    if (String(format.group(r)).trim() !== group) return;
    const incident = { 'Request ID': nextId(data, INCIDENT), ...format.incident(r) };
    const number = incident['Incident Number'];
    data.incidents.push(incident);
    for (const e of entries(format.worklog(r))) {
      data.worklogs.push({
        'Work Log ID': nextId(data, WORKLOG), 'Incident Number': number, 'Work Log Type': 'General Information', Description: null,
        'Detailed Description': e.text.trim(), 'View Access': 'Internal', 'Work Log Submitter': e.who.trim(), 'Submit Date': iso(e.at),
      });
    }
    for (const e of entries(format.audit(r))) {
      data.audit.push({
        'Request ID': nextId(data, AUDIT), 'Original Request ID': incident['Request ID'], 'Incident Number': number,
        'Fields Changed': e.text.split(':')[0].trim(), Log: e.text.trim(), User: e.who.trim(), 'Create Date': iso(e.at),
      });
    }
  };
  const build = () => {
    if (!data.incidents.length) throw new Error(`Ese CSV no tiene incidencias del grupo ${group}.`);
    // los catálogos, con las combinaciones de categorización que traen
    data.productCatalog = catalogOf(data, PRODUCT_CATALOG, PRODUCT_FIELDS);
    data.operationalCatalog = withOperationalCategories(data, catalogOf(data, OPERATIONAL_CATALOG, OPERATIONAL_FIELDS));
    return data;
  };
  return { add, build };
};

export const seedOf = (rows, options) => {
  const seed = createSeed(options);
  rows.forEach(seed.add);
  return seed.build();
};
