// Al resolver (dominio, sin E/S): lo que el técnico ya escribió en las notas de
// Remedy, para no pedírselo dos veces, lo que la auditoría de calidad mira y aún
// falta, y si lo que llega para enviar cumple todo. Lo decide el bridge, no la
// web: lo que la web enseña sale de aquí, y lo que envía se vuelve a comprobar.
//
// Al resolver se escriben dos cosas distintas (procedimiento de ECOM):
// - la nota interna de resolución, `[RESOLUCION]`, que solo ve el equipo;
// - la nota externa para el centro en Remedy, con tres puntos: qué ocurrió (lo dice la
//   nota de diagnóstico), cómo se resolvió y qué se hará para evitarlo. Lo
//   reciben el interlocutor y todos los que han participado (paso 2.8 del
//   proceso de resolución de soporte).
import { fail, MAX_TEXT } from './draft.js';
import { letter } from './letter.js';

// Las notas internas que pide la auditoría, por orden. La etiqueta, con o sin
// tilde (en el CSV a veces llega rota).
const NOTES = [
  { key: 'initial', label: 'Situación inicial', tag: /^SITUACI.?N INICIAL$/ },
  { key: 'recurrence', label: 'Recurrencia', tag: /^RECURRENCIA$/ },
  { key: 'background', label: 'Antecedentes', tag: /^ANTECEDENTES$/ },
  { key: 'analysis', label: 'Análisis', tag: /^AN.?LISIS$/ },
  { key: 'diagnosis', label: 'Diagnóstico', tag: /^DIAGN.?STICO$/ },
  { key: 'resolution', label: 'Resolución', tag: /^RESOLUCI.?N$/ },
];
// Las de una crítica.
const CRITICAL = [
  { key: 'major', label: '¿Es mayor incidente?', tag: /^MAJOR INCIDENT$/ },
  { key: 'restored', label: 'Servicio restablecido', tag: /^SERVREST$/ },
];
const TAG = /^\s*\[([^\]]+)\]\s*/;
const byKey = new Map([...NOTES, ...CRITICAL].map((n) => [n.key, n]));

// Las notas del método por orden (reunión del 17/11/2026): iguales al resolver y al escalar hasta
// el análisis; en una crítica, la evaluación de mayor incidente va justo después de la situación inicial.
// more: las que siguen (al resolver, el diagnóstico y la resolución). → [{ key, label }]
export const methodNotes = (critical, more = []) => ['initial', ...(critical ? ['major'] : []), 'recurrence', 'background', 'analysis', ...more]
  .map((k) => byKey.get(k));

const keyOf = (text) => {
  const m = String(text).match(TAG);
  if (!m) return null;
  const t = m[1].normalize('NFD').replace(/[̀-ͯ]/g, '').toUpperCase().trim();
  return [...NOTES, ...CRITICAL].find((n) => n.tag.test(t))?.key || null;
};

// La última nota de cada etiqueta: { diagnosis: { at, who, text }, … }
export const lastByKey = (worklog = []) => {
  const out = {};
  for (const n of worklog) {
    const k = keyOf(n.text);
    if (k) out[k] = { ...n, text: n.text.replace(TAG, '').trim() };
  }
  return out;
};

// «2026-10-27 09:12» → «27/10 09:12», como en el resto de SIA
const short = (at) => `${at.slice(8, 10)}/${at.slice(5, 7)} ${at.slice(11, 16)}`;
const from = (n, label) => n ? { value: n.text, from: `${label.toLowerCase()} (${short(n.at)}, ${n.who})` } : null;

export const resolveDraft = (issue) => {
  const last = lastByKey(issue.worklog);
  const critical = issue.priority === 'CRITICAL';
  const notes = methodNotes(critical, ['diagnosis', 'resolution', ...(critical ? ['restored'] : [])]).map(({ key, label }) => ({ key, label, note: last[key] || null }));
  const missing = notes.filter((n) => !n.note && n.key !== 'resolution').map((n) => n.label);

  const warnings = [];
  // paso 3.5: avisar al proveedor o al equipo escalado de que está resuelta
  if (issue.vendorTicket) warnings.push(`Tiene el ticket de proveedor ${issue.vendorTicket}: avisa de que se ha resuelto.`);

  return {
    notes,
    missing,
    draft: { what: from(last.diagnosis, 'Diagnóstico'), how: from(last.resolution, 'Resolución') },
    resolution: last.resolution || null,
    warnings,
  };
};

// Se resuelve lo que aún está abierto en Remedy.
export const OPEN = new Set(['ASSIGNED', 'IN_PROGRESS', 'PENDING']);
// Los campos del envío, con la etiqueta que ve el técnico (la de actions.js).
const REQUIRED = [['note', 'Nota interna de resolución'], ['what', '¿Qué ha ocurrido?'], ['how', '¿Cómo se ha resuelto?'], ['prevent', '¿Qué se hará para que no se repita?']];

// issue + fields (cleanFields) → lo que se envía. Si la nota de resolución ya
// está en Remedy, vale esa y no la que llegue. Lanza 409 si no se puede resolver
// y 400 si falta un campo.
export const checkResolve = (issue, fields) => {
  if (!OPEN.has(issue.status)) throw fail('Esta incidencia ya está resuelta o cerrada.', 409);
  const r = resolveDraft(issue);
  if (r.missing.length) throw fail(`Para escribir la nota de cierre faltan en Remedy: ${r.missing.join(', ')}.`, 409);
  // La nota de resolución que ya estaba en Remedy es el punto de partida: si el técnico la cambia, vale la suya
  const out = { ...fields, note: fields.note.trim() ? fields.note : (r.resolution?.text ?? '') };
  const empty = REQUIRED.find(([k]) => !out[k].trim());
  if (empty) throw fail(`Falta: ${empty[1]}`);
  return out;
};

// Al resolver, en Remedy: Resuelta, con el motivo «acción adicional innecesaria» (No Further Action Required) y la nota
// de cierre como su resolución (Remedy la exige para resolver)
export const NO_FURTHER_ACTION = 'No Further Action Required';
export const resolvedValues = (note) => ({ Status: 'Resolved', Status_Reason: NO_FURTHER_ACTION, Resolution: String(note || '').trim() });

// El mensaje de resolución al centro (la nota pública que se deja al resolver): el que se ha visto y retocado en el
// informe (message) o, si no llega, uno con lo escrito en cada pregunta, en forma de carta (letter.js) y en el idioma
// elegido (lang: es | en). Sin las fichas de imagen, que van en el adjunto. → el texto, o lanza si no vale
const HEADINGS = {
  es: ['Qué ha ocurrido', 'Cómo se ha resuelto', 'Qué se hará para que no se repita'],
  en: ['What happened', 'How it was solved', 'What we will do to prevent it'],
};
const IMAGE_TAG = /\[imagen\d+\]/g;
export const resolutionMessage = (fields, message) => {
  if (message !== undefined && (typeof message !== 'string' || message.length > MAX_TEXT)) throw fail('El mensaje al centro no es válido.');
  if (message?.trim()) return message.trim();
  const lang = fields.lang === 'en' ? 'en' : 'es';
  const body = ['what', 'how', 'prevent'].map((k, i) => `${HEADINGS[lang][i]}\n${String(fields[k] ?? '').replace(IMAGE_TAG, '').trim()}`).join('\n\n');
  return letter(lang, body);
};
