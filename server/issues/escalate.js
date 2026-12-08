// Al escalar (dominio, sin E/S): sin análisis no hay motivo para escalar (la
// auditoría resta −3), así que Escalar y Unir a un ticket solo se abren con las
// notas del método que lo dejan escrito en Remedy. Lo decide el bridge, como en
// Resolver; el catálogo de destinos y el formato del ticket los mira la web
// (escalate.js), que de momento tiene el catálogo de prueba.
import { fail, MAX_TEXT } from './draft.js';
import { methodNotes, lastByKey } from './resolve.js';
import { MOCK_PRODUCT_NAME, BUG_CATEGORY, N3_TAG } from './categorization.js';
import { withTag } from './team-transfer.js';

// Las notas del método hasta el análisis, como al resolver (reunión del 17/11/2026): situación inicial,
// en críticas la evaluación de mayor incidente, recurrencia, antecedentes y análisis. El diagnóstico
// no: a veces se escala justo porque no se llega a él. [RECURRENCIA] es la de Remedy (las incidencias
// abiertas del mismo problema); los escalados del mismo problema en Jira los busca SIA al abrir
// Escalar, cada vez (la web, findEscalations; de momento, de prueba).

// → { notes: [{ key, label, note }], missing: [label], analysis, background }
// analysis: la nota [ANALISIS], con la que empieza el motivo; background: [ANTECEDENTES].
export const escalateCheck = (issue) => {
  const last = lastByKey(issue.worklog);
  const notes = methodNotes(issue.priority === 'CRITICAL').map(({ key, label }) => ({ key, label, note: last[key] || null }));
  return { notes, missing: notes.filter((n) => !n.note).map((n) => n.label), analysis: last.analysis || null, background: last.background || null };
};

// Se escala lo que se está trabajando; una Resuelta, por la causa raíz. Una
// Pendiente ya espera a un tercero.
export const ESCALABLE = new Set(['ASSIGNED', 'IN_PROGRESS', 'RESOLVED']);

// Lo que escribe el técnico (escalate-form.js), todo texto, y el paso en el que va.
// mins: lo mínimo del destino que ha confirmado, separado por comas; comment: lo que se comenta en
// el ticket al unirla (nutrir).
// target: el nombre del destino, como lo enseña la web (el catálogo está en la web), para la nota [NUEVO ESCALADO];
// jiraFound: las claves de los escalados parecidos que encontró la búsqueda en Jira al abrir Escalar (separadas por comas);
// level: el nivel del destino (N2, N3…), del catálogo de la web.
const FIELDS = ['dest', 'destOther', 'linked', 'linkedOther', 'reason', 'jiraPriority', 'sent', 'mins', 'comment', 'target', 'jiraFound', 'level'];
const MODES = ['escalate', 'link'];
const STEPS = [1, 2, 3, 4, 5, 6];   // el 6: nutrir, al unir

// body del formulario → { mode, …FIELDS, step }. Lo que no cuadra se rechaza, como en Resolver.
export const cleanEscalate = (body) => {
  if (body === null || typeof body !== 'object' || Array.isArray(body)) throw fail('El borrador no es válido.');
  const out = { mode: body.mode ?? 'escalate' };
  if (!MODES.includes(out.mode)) throw fail('El borrador no es válido.');
  for (const f of FIELDS) {
    const v = body[f] ?? '';
    if (typeof v !== 'string') throw fail('El borrador no es válido.');
    if (v.length > MAX_TEXT) throw fail(`Un texto pasa de ${MAX_TEXT.toLocaleString('es-ES')} caracteres.`);
    out[f] = v;
  }
  const step = Number(body.step ?? 1);   // llega como texto del formulario
  if (!STEPS.includes(step)) throw fail('El borrador no es válido.');
  return { ...out, step };
};

// Al confirmar, otra vez: las notas y lo que no puede faltar. Lanza 409 sin las
// notas y 400 si falta algo.
export const checkEscalate = (issue, f) => {
  const { missing } = escalateCheck(issue);
  if (missing.length) throw fail(`Para escalar faltan en Remedy: ${missing.join(', ')}.`, 409);
  const s = (k) => f[k].trim();
  if (f.mode === 'link') {
    if (!s(f.linked === 'other' ? 'linkedOther' : 'linked')) throw fail('Falta: el ticket al que unirla.');
    if (!s('comment')) throw fail('Falta: el comentario para el ticket.');
    return f;
  }
  if (!s('dest') || (f.dest === 'other' && !s('destOther'))) throw fail('Falta: a qué equipo se escala.');
  if (!s('reason')) throw fail('Falta: qué pasa.');
  return f;
};

// Al crear un escalado desde cero: la nota [NUEVO ESCALADO], que solo deja SIA (notes.js), con a quién, la prioridad
// del Jira y el motivo. f: lo confirmado (checkEscalate)
export const NEW_TAG = 'NUEVO ESCALADO';
export const newEscalationNote = (f) => {
  const to = f.target.trim() || (f.dest === 'other' ? f.destOther.trim() : f.dest.trim());
  return `Escalada a ${to}${f.jiraPriority.trim() ? ` (prioridad del Jira: ${f.jiraPriority.trim()})` : ''}. ${f.reason.trim()}`;
};

// Al crear un escalado nuevo, la nota [ANTECEDENTES] (la deja «Buscar relaciones») se completa con lo buscado en Jira al
// escalar: si encontró escalados parecidos (ninguno del mismo problema: por eso se escala de nuevo) o ninguno.
// jiraFound: sus claves, separadas por comas. Si la nota ya lo decía (otro escalado), se cambia esa línea.
const JIRA_LINE = 'Antecedentes en Jira (al escalar):';
export const jiraBackgroundLine = (jiraFound) => {
  const keys = [...new Set(String(jiraFound || '').split(',').map((k) => k.trim()).filter(Boolean))];
  return keys.length
    ? `${JIRA_LINE} ${keys.length === 1 ? 'un escalado parecido' : `${keys.length} escalados parecidos`} (${keys.join(', ')}), ninguno del mismo problema: se crea uno nuevo.`
    : `${JIRA_LINE} ningún escalado del mismo problema.`;
};
export const withJiraBackground = (text, line) => {
  const kept = String(text || '').split('\n').filter((l) => !l.startsWith(JIRA_LINE)).join('\n').trim();
  return kept ? `${kept}\n${line}` : line;
};

// Escalada a un N3 (desarrollo), o unida a un escalado de un N3 que ya existe: lleva la etiqueta ITD (la que dice que es
// de un N3) y es un bug: se categoriza sola como BUG DEL SISTEMA, con el nombre de producto que, de momento, se simula
// (GESTION) hasta leerlo de Remedy. Una petición de servicio, que no lleva las categorías de incidencia, solo la etiqueta.
// → los valores para Remedy, o null si no toca
export const N3_CATEGORIZATION = { 'Categorization Tier 3': BUG_CATEGORY, 'Product Name': MOCK_PRODUCT_NAME };
// level: el nivel del destino o del escalado al que se une (N3…); request: si es una petición; tags: sus etiquetas
export const n3Categorization = (level, request, tags = '') => (String(level || '').trim() === 'N3'
  ? { TAGS: withTag(tags, N3_TAG), ...(request ? {} : N3_CATEGORIZATION) } : null);
