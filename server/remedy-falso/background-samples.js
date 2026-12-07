// Antecedentes de ejemplo para el Remedy falso (dominio puro): incidencias
// resueltas y cerradas inventadas para probar la búsqueda de antecedentes de SIA
// (server/issues/background.js), que las extracciones de incidencias abiertas no
// traen. Cada una copia de una abierta su centro, su categorización y su resumen,
// para que salga al buscar por su centro, su módulo o sus palabras; sus fechas de
// resolución se reparten por los últimos 3 meses (para probar el periodo), y cada
// una lleva una resolución y su nota [RESOLUCION] inventadas. La primera queda
// como padre de la abierta de la que sale: así hay un grupo que ya tiene
// antecedentes. Se añaden una sola vez (data.backgroundSamples).
import { nextId, INCIDENT, WORKLOG, ASSOCIATION, DUPLICATE_OF } from './remedy.js';

// hace cuántos días se resolvió cada una: de la última semana a casi 3 meses
const DAYS_AGO = [1, 3, 6, 10, 15, 22, 29, 40, 55, 65, 80, 88];
const RESOLUTIONS = [
  'Se reprocesaron los mensajes pendientes y el centro confirmó que funciona.',
  'Se corrigió el dato maestro y se relanzó la operación.',
  'Se reinició el servicio afectado; el centro confirma la recuperación.',
  'Se escaló a desarrollo y se aplicó la corrección publicada.',
  'Se reconfiguró el equipo del centro y se validó con el usuario.',
  'Se liberó el bloqueo de la orden y se completó el flujo.',
];
const OPEN = new Set(['Assigned', 'In Progress', 'Pending']);
const COPIED = ['Description', 'Detailed Decription', 'Tags', 'Priority', 'Assigned Group', 'Service Type', 'Product Categorization Tier 1',
  'Product Categorization Tier 2', 'Product Categorization Tier 3', 'Product Name', 'Categorization Tier 3'];
const MODULE = 'Product Categorization Tier 3';

const iso = (date) => date.toISOString();
const daysBefore = (now, days, hours = 0) => new Date(now.getTime() - (days * 24 + hours) * 3600000);

// Las abiertas de las que salen: una por centro y módulo, por orden de número, hasta tantas como fechas
export const sourcesOf = (data) => {
  const seen = new Set();
  return [...data.incidents]
    .filter((i) => OPEN.has(i.Status) && i['Assigned Group'])
    .sort((a, b) => a['Incident Number'].localeCompare(b['Incident Number']))
    .filter((i) => {
      const key = `${i.Description?.slice(0, 6)}|${i[MODULE] || ''}`;
      if (seen.has(key)) return false;
      seen.add(key);
      return true;
    })
    .slice(0, DAYS_AGO.length);
};

// Añade los antecedentes de ejemplo a data → los números añadidos ([] si ya estaban o no hay abiertas)
export const addBackgroundSamples = (data, { now = new Date() } = {}) => {
  if (data.backgroundSamples) return [];
  data.associations ??= [];
  const added = sourcesOf(data).map((src, k) => {
    const resolved = daysBefore(now, DAYS_AGO[k]);
    const reported = daysBefore(now, DAYS_AGO[k] + 2, 3);
    const number = `INC9${String(k + 1).padStart(11, '0')}`;
    const status = DAYS_AGO[k] > 30 ? 'Closed' : 'Resolved';   // las de hace más de un mes, ya cerradas
    const resolution = RESOLUTIONS[k % RESOLUTIONS.length];
    data.incidents.push({
      'Request ID': nextId(data, INCIDENT), 'Incident Number': number,
      ...Object.fromEntries(COPIED.map((f) => [f, src[f] ?? null])),
      Status: status, Status_Reason: 'No Further Action Required', Assignee: 'Técnico de prueba', Resolution: resolution,
      'Reported Date': iso(reported), 'Last Modified Date': iso(resolved), 'Last Resolved Date': iso(resolved),
    });
    data.worklogs.push({
      'Work Log ID': nextId(data, WORKLOG), 'Incident Number': number, 'Work Log Type': 'General Information', Description: null,
      'Detailed Description': `[RESOLUCION] ${resolution}`, 'View Access': 'Internal', 'Work Log Submitter': 'tecnico.prueba', 'Submit Date': iso(resolved),
    });
    return { number, source: src['Incident Number'] };
  });
  // un grupo que ya tiene antecedentes: la abierta de la que sale la primera, hija suya
  const [first] = added;
  if (first && !data.associations.some((a) => a['Request ID01'] === first.source || a['Request ID02'] === first.source)) {
    data.associations.push({ 'Association ID': nextId(data, ASSOCIATION), 'Request ID01': first.source, 'Request ID02': first.number,
      'Association Type01': DUPLICATE_OF, Submitter: 'tecnico.prueba', 'Create Date': iso(now) });
  }
  data.backgroundSamples = true;
  return added;
};
