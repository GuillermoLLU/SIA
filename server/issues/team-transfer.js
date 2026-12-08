// Traspasar a otro equipo (dominio, sin E/S): qué se cambia en Remedy y qué nota se deja con cada uno.
// - AYS SOPORTE - SISU (solo desde SGA): la etiqueta SISUINC (pasa a origen SISU); sigue siendo de quien la tiene,
//   salvo que elija devolverla a la cola (release): entonces, además, Asignada y sin responsable.
// - AYS SOPORTE - SGA (solo desde SISU): sin la etiqueta SISUINC (origen SGA); igual, devolverla a la cola es opcional.
// - Peticiones: el tipo de ticket pasa a petición del servicio (sale de nuestra cola), con la nota interna [ACT].
// - T-Systems: la etiqueta TSYS (sale de la cola), con la nota a @TSYS.
// - Oficina técnica: el grupo pasa a AYS OFICINA TECNICA - CD2, Asignada y sin responsable (sale de la cola), con la
//   nota a @OTN2.
// La nota la escribe (o retoca) el técnico; la web la trae escrita con la de cada equipo (web/src/issues/transfer.js).
import { isRequest } from './categorization.js';

export const REQUEST_TYPE = 'User Service Request';
export const OFFICE_GROUP = 'AYS OFICINA TECNICA - CD2';
const SISU_TAG = 'SISUINC';
const TSYS_TAG = 'TSYS';

// Las etiquetas de Remedy («A;B=x») → los nombres; añadir o quitar una, sin tocar las demás (sin ninguna, null)
const entries = (tags) => String(tags || '').split(';').map((t) => t.trim()).filter(Boolean);
export const tagNames = (tags) => entries(tags).map((t) => t.split('=')[0]);
export const withTag = (tags, tag) => (tagNames(tags).includes(tag) ? String(tags) : [...entries(tags), tag].join(';'));
const withoutTag = (tags, tag) => entries(tags).filter((t) => t.split('=')[0] !== tag).join(';') || null;
const toQueue = { Status: 'Assigned', Assignee: null };

const TEAMS = {
  // optional: devolverla a la cola lo elige quien traspasa; los demás salen de la cola siempre (leaves)
  sisu: { name: 'AYS SOPORTE - SISU', available: (i) => !i.sisu, values: (i) => ({ TAGS: withTag(i.tags, SISU_TAG) }), note: 'reason', optional: true },
  sga: { name: 'AYS SOPORTE - SGA', available: (i) => !!i.sisu, values: (i) => ({ TAGS: withoutTag(i.tags, SISU_TAG) }), note: 'reason', optional: true },
  peticion: { name: 'Peticiones', available: (i) => !isRequest(i.serviceType), values: () => ({ 'Service Type': REQUEST_TYPE }), note: 'act' },
  tsys: { name: 'T-Systems', available: () => true, values: (i) => ({ TAGS: withTag(i.tags, TSYS_TAG) }), note: 'team' },
  oficina: { name: 'Oficina técnica', available: () => true, values: () => ({ 'Assigned Group': OFFICE_GROUP, ...toQueue }), note: 'team' },
};

// El traspaso a un equipo para esta issue → { name, values (para Remedy), note ({ body, visibility, tag }), leaves (deja
// de ser de quien la tenía) } o el porqué no: { error }. text: la nota escrita; release: devolverla a la cola, en los que
// es opcional (SISU y SGA).
export const teamTransfer = (team, issue, text, { release = false } = {}) => {
  const t = TEAMS[team];
  if (!t) return { error: 'Ese equipo no existe.' };
  if (!t.available(issue)) return { error: `A ${t.name} no se traspasa una incidencia ${issue.sisu ? 'de SISU' : 'de SGA'}${team === 'peticion' ? ' que ya es una petición' : ''}.` };
  const body = String(text ?? '').trim();
  if (!body) return { error: 'Escribe la nota del traspaso.' };
  const note = t.note === 'act' ? { body, visibility: 'internal', tag: 'ACT' }
    : t.note === 'reason' ? { body: `Traspasada a ${t.name}: ${body}`, visibility: 'internal', tag: null }
      : { body, visibility: 'internal', tag: null };
  const leaves = t.optional ? release === true : true;
  return { name: t.name, values: { ...t.values(issue), ...(t.optional && leaves ? toQueue : {}) }, note, leaves };
};

// ¿Sigue siendo de nuestra cola? Las peticiones del servicio y las de T-Systems, no
export const inOurQueue = (issue) => !isRequest(issue.serviceType) && !tagNames(issue.tags).includes(TSYS_TAG);
