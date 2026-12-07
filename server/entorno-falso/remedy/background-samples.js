// Antecedentes de ejemplo para el Remedy falso (dominio puro): incidencias
// resueltas y cerradas inventadas para probar la búsqueda de antecedentes de SIA
// (server/issues/background.js), que las extracciones de incidencias abiertas no
// traen. Cada centro con incidencias abiertas tiene los suyos: hasta PER_CENTER,
// de módulos distintos si los hay. Cada uno copia de una abierta su centro, su
// categorización y su resumen, para que salga al buscar por su centro, su módulo
// o sus palabras; sus fechas de resolución se reparten por los últimos 3 meses
// (para probar el periodo), y cada uno lleva una resolución y su nota
// [RESOLUCION] inventadas. El primero que se añade queda como padre de la
// abierta de la que sale (si aún no hay ninguno así): un grupo que ya tiene
// antecedentes. Se pueden volver a añadir: solo se completan los centros que
// aún no tienen ninguno (los de ejemplo son los INC9…).
import { nextId, INCIDENT, WORKLOG, ASSOCIATION, DUPLICATE_OF } from './remedy.js';

export const PER_CENTER = 2;
// hace cuántos días se resolvió cada uno, por turnos: de la última semana a casi 3 meses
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
const SAMPLE = /^INC9\d{11}$/;   // los números de los de ejemplo: INC9 y once cifras

const iso = (date) => date.toISOString();
const daysBefore = (now, days, hours = 0) => new Date(now.getTime() - (days * 24 + hours) * 3600000);
// el centro de una incidencia: el código con que empieza su resumen
export const centerOf = (i) => String(i.Description ?? '').match(/^(\d{6})\s/)?.[1] || '';

// Las abiertas de las que salen: de cada centro que aún no tiene ninguno de ejemplo, hasta PER_CENTER,
// de módulos distintos primero, por orden de número
export const sourcesOf = (data) => {
  const covered = new Set(data.incidents.filter((i) => SAMPLE.test(i['Incident Number'])).map(centerOf));
  const byCenter = new Map();
  for (const i of [...data.incidents].sort((a, b) => a['Incident Number'].localeCompare(b['Incident Number']))) {
    const center = centerOf(i);
    if (!OPEN.has(i.Status) || !i['Assigned Group'] || !center || covered.has(center)) continue;
    byCenter.set(center, [...(byCenter.get(center) || []), i]);
  }
  return [...byCenter.values()].flatMap((list) => {
    const seen = new Set();
    const firstOfModule = list.filter((i) => !seen.has(i[MODULE] || '') && seen.add(i[MODULE] || ''));
    return [...firstOfModule, ...list.filter((i) => !firstOfModule.includes(i))].slice(0, PER_CENTER);
  });
};

// Añade los antecedentes de ejemplo a data → los números añadidos, con la abierta de la que sale cada uno
// ([] si ya los tienen todos los centros o no hay abiertas)
export const addBackgroundSamples = (data, { now = new Date() } = {}) => {
  data.associations ??= [];
  const taken = data.incidents.filter((i) => SAMPLE.test(i['Incident Number'])).length;
  const added = sourcesOf(data).map((src, k) => {
    const n = taken + k;
    const days = DAYS_AGO[n % DAYS_AGO.length];
    const resolved = daysBefore(now, days);
    const reported = daysBefore(now, days + 2, 3);
    const number = `INC9${String(n + 1).padStart(11, '0')}`;
    const status = days > 30 ? 'Closed' : 'Resolved';   // las de hace más de un mes, ya cerradas
    const resolution = RESOLUTIONS[n % RESOLUTIONS.length];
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
  // un grupo que ya tiene antecedentes, si aún no lo hay: la abierta de la que sale el primero, hija suya
  const [first] = added;
  const hasSampleGroup = data.associations.some((a) => SAMPLE.test(a['Request ID02']));
  if (first && !hasSampleGroup && !data.associations.some((a) => a['Request ID01'] === first.source || a['Request ID02'] === first.source)) {
    data.associations.push({ 'Association ID': nextId(data, ASSOCIATION), 'Request ID01': first.source, 'Request ID02': first.number,
      'Association Type01': DUPLICATE_OF, Submitter: 'tecnico.prueba', 'Create Date': iso(now) });
  }
  return added;
};
