// Vincular al escalado de su grupo (dominio, sin E/S). Si una incidencia de su grupo de recurrencia (la
// padre y sus hijas, en Remedy) ya está escalada (su número de proveedor lleva una clave de Jira), no se
// vuelve a escalar: se vincula a ese Jira (conocimiento: «si ya existe un Jira, se vincula y no se vuelve
// a escalar»). Vincular, como unir en Escalar, pide antes las notas del método hasta el análisis.
// En Remedy: la clave en el número de proveedor (la primera, que es la que mira el vigía de escalados),
// Pendiente de proveedor externo y la nota [ACTUALIZAR ESCALADO].
import { jiraKeys } from '../shared/jira.js';
import { isDiscarded } from '../metrics/escalation.js';
import { langOf, letter } from './letter.js';

// Solo se vincula a un escalado vivo: uno en estado final (de la categoría terminada de Jira, con fecha de
// resolución, o descartado o cancelado) no recibe más incidencias; si el problema sigue, se escala de nuevo.
// j: el detalle del Jira (metrics/jira.js detail)
export const isFinal = (j) => !!j && (j.done || !!j.resolved || isDiscarded(j.status));
export const finalText = (key, status) => `${key} está en un estado final (${status || 'cerrado'}): solo se vincula a un escalado vivo. Si el problema sigue, escala de nuevo.`;
// una incidencia de Remedy (unir a una INC) ya acabada
export const DONE_REMEDY = new Map([['RESOLVED', 'Resuelta'], ['CLOSED', 'Cerrada'], ['CANCELLED', 'Cancelada']]);

export const LINK_TAG = 'ACTUALIZAR ESCALADO';
// Las notas obligatorias para vincular (de las del método, escalate.js): su análisis. Si falta, no se vincula: se
// dice que falta (el técnico lo hace antes, y puede basarse en la incidencia relacionada).
export const LINK_NOTES = new Set(['analysis']);
export const VENDOR_REASON = 'Third Party Vendor Action Reqd';
const VENDOR_MAX = 50;   // lo que admite el número de proveedor en Remedy
// se vincula lo que se está trabajando o ya espera (a un tercero o al centro); no lo resuelto
export const LINKABLE = new Set(['ASSIGNED', 'IN_PROGRESS', 'PENDING']);

// ¿Ya lleva esa clave en su número de proveedor?
export const carries = (issue, key) => jiraKeys(issue?.vendorTicket).includes(key);

// issue y members (las del grupo que se conocen, con su número de proveedor; ella misma no cuenta)
// → [{ key, from: [{ id, status }], linked }], por orden de aparición
export const groupEscalations = (issue, members) => {
  const byKey = new Map();
  for (const m of members) {
    if (!m || m.id === issue.id) continue;
    for (const key of jiraKeys(m.vendorTicket)) {
      if (!byKey.has(key)) byKey.set(key, { key, from: [], linked: carries(issue, key) });
      byKey.get(key).from.push({ id: m.id, status: m.status });
    }
  }
  return [...byKey.values()];
};

// Reabrir un escalado resuelto: la transición a un estado abierto. Primero la que se llama «Reabrir»/«Reopen»;
// si no, la que va a uno por hacer (con preferencia por los de siempre: abierto, backlog, en cartera…); si no, a
// uno en curso. transitions: [{ id, name, to: { name, category } }] (metrics/jira.js)
const REOPEN = /reab|reopen/i;
const OPEN_NAME = /abiert|open|backlog|cartera|to do|pendiente/i;
export const reopenTransition = (transitions) => transitions.find((t) => REOPEN.test(t.name))
  || transitions.find((t) => t.to.category === 'new' && OPEN_NAME.test(t.to.name))
  || transitions.find((t) => t.to.category === 'new')
  || transitions.find((t) => t.to.category === 'indeterminate') || null;

// El diagnóstico que se propone a partir del Jira resuelto (detail: metrics/jira.js), para que el técnico lo retoque:
// lo último que dijo el equipo
// Los comentarios que escribe SIA en el Jira (soporte): reclamar, reabrir, vincular. No son del equipo
const BY_SUPPORT = /^(Reclamación de soporte|Reabierto por soporte|Se vincula )/;
// El comentario de cierre: el último del equipo (no de soporte) hasta que se resolvió; sin fecha de resolución, el
// último del equipo. detail.comments: el más reciente primero → { by, at, text } | null
export const closingComment = (detail) => {
  const team = (detail?.comments || []).filter((c) => !BY_SUPPORT.test(String(c.text || '').trim()));
  const until = detail?.resolved || '';
  return team.find((c) => !until || !c.at || c.at <= until) || team[0] || null;
};
// El diagnóstico que se propone: el comentario de cierre del equipo, tal cual, para retocarlo
export const diagnosisFromJira = (detail) => closingComment(detail)?.text || '';

// El número de proveedor con la clave delante; si con lo que tenía no cabe, solo la clave
export const vendorWith = (current, key) => {
  const old = String(current || '').trim();
  if (!old) return key;
  const both = `${key}; ${old}`;
  return both.length <= VENDOR_MAX ? both : key;
};

// Los valores para Remedy. Una resuelta (unida por la causa raíz, desde Escalar) se queda como está: solo
// cambia su número de proveedor
export const linkValues = (issue, key) => ({ 'Vendor Ticket Number': vendorWith(issue.vendorTicket, key),
  ...(issue.status === 'RESOLVED' ? {} : { Status: 'Pending', Status_Reason: VENDOR_REASON }) });

// El ticket al que se une desde Escalar, como lo escribe el técnico (con prefijos como «ITD:», igual que lo
// limpia la web, web/src/issues/escalate.js) → { key, jira: si es de Jira } o null si no es uno solo y válido.
// Puede ser de Jira (PROYECTO-número) o una incidencia de Remedy (INC y 12 dígitos), que no se comenta.
const JIRA = /^[A-Z][A-Z0-9]*-\d+$/;
const REMEDY = /^INC\d{12}$/;
export const ticketOf = (raw) => {
  const parts = String(raw ?? '').toUpperCase().replace(/\b[A-Z]{2,6}\s*:\s*/g, ' ').split(/[\s,;|]+/).filter(Boolean);
  if (parts.length !== 1 || !(JIRA.test(parts[0]) || REMEDY.test(parts[0]))) return null;
  return { key: parts[0], jira: JIRA.test(parts[0]) };
};

// La nota: a qué Jira y por qué incidencias del grupo
export const linkNote = (esc, previous = '') => {
  const ids = esc.from.map((f) => f.id);
  // lo que tenía y no cabe junto a la clave queda en la nota
  const old = String(previous || '').trim();
  const kept = old && vendorWith(old, esc.key) === esc.key ? ` Número de proveedor anterior: ${old}.` : '';
  return `Vinculada al escalado ${esc.key}, el de su grupo de recurrencia (${ids.length === 1 ? 'lo lleva' : 'lo llevan'} ${ids.join(', ')}): no se vuelve a escalar.${kept}`;
};

// El comentario para el Jira: que hay una incidencia más esperando
export const jiraComment = (issue, centerName = '') =>
  `Se vincula ${issue.id}${centerName ? ` (${centerName})` : issue.center ? ` (centro ${issue.center})` : ''}: mismo problema, del mismo grupo de recurrencia en Remedy. ${issue.text || ''}`.trim();

// El aviso al centro al escalar (conocimiento: «al centro se le escribe … un aviso de pendiente al escalar»): una nota
// pública en forma de carta, en palabras de quien no es técnico, igual al crear el escalado que al actualizarlo (vincular o unir). Una
// Resuelta, escalada por la causa raíz, no queda pendiente: no se avisa (noticeFor da null).
// how: 'new' (escalado nuevo, to: a quién) | 'update' (unida a uno que ya existe, key: su clave)
const NOTICE = {
  es: {
    new: (id, to) => `Hemos trasladado la incidencia ${id} al equipo responsable${to ? ` (${to})` : ''} para que la revise. Queda pendiente de su respuesta: os avisaremos en cuanto haya novedades.`,
    update: (id, key) => `La incidencia ${id} es el mismo problema que ya está revisando el equipo responsable${key ? ` (referencia ${key})` : ''}. La hemos unido a ese seguimiento y queda pendiente de su respuesta: os avisaremos en cuanto haya novedades.`,
  },
  en: {
    new: (id, to) => `We have passed incident ${id} on to the responsible team${to ? ` (${to})` : ''} for review. It is now pending their response: we will let you know as soon as there is any news.`,
    update: (id, key) => `Incident ${id} is the same problem that the responsible team is already looking into${key ? ` (reference ${key})` : ''}. We have linked it to that follow-up and it is now pending their response: we will let you know as soon as there is any news.`,
  },
};
// En forma de carta (letter.js), en el idioma de la nota de apertura del centro (issue.notes)
export const centerNotice = (issue, { how, to = '', key = '' }) => {
  if (issue.status === 'RESOLVED') return null;
  const lang = langOf(issue.notes);
  return letter(lang, how === 'new' ? NOTICE[lang].new(issue.id, to) : NOTICE[lang].update(issue.id, key));
};
