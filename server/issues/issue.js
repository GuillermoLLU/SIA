// De una fila de la consulta de Remedy (la que usa hoy el equipo) a una issue
// de SIA. Solo lo que el equipo ha explicado:
// - el número del summary es el código del centro afectado; tras él va la
//   criticidad escrita a mano, que no hace falta repetir;
// - en TAGS, SISUINC = abierta desde SISU; PRIO = priorizada por negocio;
// - WORKLOG_DETAIL son las notas de trabajo de Remedy: cada una con fecha,
//   quién y texto (worklog), de la más antigua a la más reciente.
import { entries } from '../shared/remedy-entries.js';

const SUMMARY = /^(\d{6})\s+(?:(?:cr[ií]tic[ao]|critical|alta|high|m[eé]dia|medium|baja|baixa|low)\b\s*)?/i;

const minute = (s) => String(s || '').slice(0, 16);

// AUDIT_DETAIL: «fecha - quién - Campo: antes → después | …». Nos quedamos
// con los cambios de estado: [fecha, antes, después].
export const statusChanges = (audit) => String(audit || '').split(' | ')
  .map((e) => e.match(/^(\S+ \S+) - .*? - Status: (.*?) → (.*)$/))
  .filter(Boolean)
  .map(([, at, from, to]) => [minute(at), from.trim(), to.trim()]);

// El histórico de estado y responsable: cada cambio de Status o de Assignee de
// AUDIT_DETAIL, con cómo estaba antes y cómo queda (estado y a nombre de quién),
// por orden, como changes. Se reconstruye hacia delante
// desde el primer valor conocido de cada campo. Si el historial no trae ningún
// cambio de responsable, no se sabe de quién era en cada momento: who va null.
// Un cambio de responsable y uno de estado del mismo instante (una sola escritura
// en Remedy) van primero el responsable: en Remedy, En curso es de alguien.
// El motivo (Status_Reason, p. ej. el de Pendiente) va con el estado: no es un paso aparte, sino el del cambio de
// estado del mismo instante (reason; '' sin motivo).
// → [{ at, from: { status, who, reason }, to: { status, who, reason } }]; who '' es la cola (nadie).
// Un traspaso entre SGA y SISU (las etiquetas, TAGS, ganan o pierden SISUINC; team-transfer.js) es un solo paso con lo que
// cambia en el mismo instante, con el origen en lugar de la persona: team ('SGA' | 'SISU') en from y to.
const MOVE = /^(Status_Reason|Status|Assignee|TAGS):\s?(.*?)\s→\s?(.*)$/;
const ORDER = { TAGS: -1, Assignee: 0, Status: 1, Status_Reason: 2 };   // del mismo instante: las etiquetas, el responsable, el estado y su motivo
const originOf = (tags) => (String(tags).split(';').some((t) => t.trim().split('=')[0] === 'SISUINC') ? 'SISU' : 'SGA');
export const statusHistory = (audit, status, assignee) => {
  const moves = entries(audit)
    .map((e) => ({ full: e.at.trim(), m: e.text.trim().match(MOVE) }))
    .filter((e) => e.m)
    .sort((a, b) => a.full.localeCompare(b.full) || ORDER[a.m[1]] - ORDER[b.m[1]])
    .map(({ full, m: [, field, from, to] }) => ({ full, at: minute(full), field, from: from.trim(), to: to.trim() }));
  const known = moves.some((m) => m.field === 'Assignee');
  const first = (field, now) => moves.find((m) => m.field === field)?.from ?? now;
  let cur = { status: first('Status', status), who: known ? first('Assignee', assignee) : null, reason: first('Status_Reason', '') };
  const out = [];
  let lastFull = null, moved = null;   // moved: el instante de un traspaso entre orígenes y su origen nuevo
  for (const { full, at, field, from: was, to } of moves) {
    if (field === 'TAGS') {
      if (originOf(was) === originOf(to)) continue;
      moved = { full, team: originOf(to) };
      out.push({ at, from: { ...cur, team: originOf(was) }, to: { ...cur, team: moved.team } });
      lastFull = full;
      continue;
    }
    // lo del mismo instante que un traspaso, en su paso
    if (moved?.full === full) {
      cur = field === 'Status_Reason' ? { ...cur, reason: to } : field === 'Status' ? { ...cur, status: to, reason: '' } : { ...cur, who: to };
      out[out.length - 1] = { ...out[out.length - 1], to: { ...cur, team: moved.team } };
      continue;
    }
    if (field === 'Status_Reason') {
      cur = { ...cur, reason: to };
      // el motivo del cambio de estado del mismo instante
      if (out.length && lastFull === full) out[out.length - 1] = { ...out[out.length - 1], to: cur };
      continue;
    }
    const from = cur;
    cur = field === 'Status' ? { ...cur, status: to, ...(from.status !== to ? { reason: '' } : {}) } : { ...cur, who: to };
    out.push({ at, from, to: cur });
    lastFull = full;
  }
  return out;
};

// WORKLOG_DETAIL: las notas de trabajo, troceadas con entries (shared/remedy-entries.js).
// Las 120 últimas: la foto se guarda entera en este
// ordenador (en octubre de 2026, la abierta con más notas tenía 65). Las notas
// del método («[ETIQUETA] …») van enteras, hasta el tope del borrador, porque
// Resolver las reutiliza; las automáticas, que pueden ser enormes, se recortan.
// Se ordena por la fecha completa: el CSV trae primero la más reciente y dos
// notas del mismo minuto quedarían al revés.
const MAX_NOTES = 120, MAX_AUTO = 1000, MAX_METHOD = 20_000;
const cut = (text) => text.slice(0, text.startsWith('[') ? MAX_METHOD : MAX_AUTO);
export const worklog = (text) => entries(text)
  .map((e) => ({ full: e.at.trim(), who: e.who.trim(), text: cut(e.text.trim()) }))
  .sort((x, y) => x.full.localeCompare(y.full)).slice(-MAX_NOTES)
  .map(({ full, ...n }) => ({ at: minute(full), ...n }));

// La categorización entera (la pestaña Categorización): producto en tres niveles y su
// nombre, y la operacional, que es una sola categoría. De Remedy llega todo (remedy-rows.js);
// la consulta solo trae tres niveles, que son los de producto. Lo que no hay, ''.
const text3 = (r, prefix) => [1, 2, 3].map((n) => String(r[`${prefix}${n}`] ?? '').trim());
export const categorizationOf = (r) => ('PRODUCTTIER1' in r
  ? { product: text3(r, 'PRODUCTTIER'), productName: String(r.PRODUCTNAME ?? '').trim(), operational: String(r.OPERATIONAL ?? '').trim() }
  : { product: text3(r, 'CATEGORIZATIONTIER'), productName: '', operational: '' });

export const toIssue = (r) => {
  const m = r.SUMMARY.match(SUMMARY);
  const tags = r.TAGS.split(';').map((t) => t.trim().split('=')[0]);
  return {
    id: r.INCIDENTNUMBER,
    center: m ? m[1] : '',
    text: (m ? r.SUMMARY.slice(m[0].length) : r.SUMMARY).trim() || r.SUMMARY,
    summary: r.SUMMARY,   // el resumen de Remedy tal cual: su título se edita en Categorización
    priority: r.PRIORITY,
    status: r.STATUS,
    reason: r.STATUSREASON,
    assignee: r.ASSIGNEE,
    group: r.ASSIGNEDGROUP,
    tags: String(r.TAGS || ''),   // las etiquetas de Remedy tal cual: los traspasos a otro equipo las cambian
    sisu: tags.includes('SISUINC'),
    prio: tags.includes('PRIO'),
    reported: minute(r.REPORTEDDATE),
    modified: minute(r.LASTMODIFIEDDATE),
    resolved: minute(r.LASTRESOLUTIONDATE),
    notes: r.NOTES,
    category: [r.CATEGORIZATIONTIER1, r.CATEGORIZATIONTIER2, r.CATEGORIZATIONTIER3].filter(Boolean).join(' › '),
    categorization: categorizationOf(r),
    serviceType: String(r.SERVICETYPE ?? '').trim(),   // de Remedy («User Service Restoration»…); la consulta no lo trae
    resolution: r.RESOLUTION,
    vendorTicket: r.VENDORTICKETNUMBER,
    related: r.CHILDREQUEST,
    // su recurrencia en Remedy (remedy-rows.js; la consulta no la trae): de quién es hija y sus hijas
    parent: String(r.PARENT ?? '').trim(),
    children: String(r.CHILDREN ?? '').split('|').map((x) => x.trim()).filter(Boolean),
    link: r.LINKREMEDY,
    changes: statusChanges(r.AUDIT_DETAIL),
    history: statusHistory(r.AUDIT_DETAIL, r.STATUS, r.ASSIGNEE),
    worklog: worklog(r.WORKLOG_DETAIL), // columna opcional: las consultas antiguas no la traen
  };
};
