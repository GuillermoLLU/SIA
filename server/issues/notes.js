// Las notas de una issue (dominio, sin E/S): qué se puede escribir y quién
// puede editar qué. Una nota la edita solo quien la escribió y durante las 24
// horas siguientes a escribirla; después queda como está. La base ya exige que
// sea propia (y esconde las privadas de los demás); aquí se decide el plazo y
// el mensaje que ve la persona.

export const EDIT_WINDOW_MS = 24 * 60 * 60 * 1000;

// Quién ve una nota: privada (solo quien la escribió), interna (el equipo) o
// pública (también el centro). Sin decirlo, interna. Con Remedy configurado, las
// internas y las públicas se escriben también como notas de trabajo (remedyNote).
const VISIBILITIES = ['private', 'internal', 'public'];
// Las etiquetas del método del equipo, las mismas que pone en Remedy delante de
// la nota («[ANALISIS] …»). Opcionales. Están todas las que piden Resolver y
// Escalar (resolve.js), para poder completarlas desde SIA, salvo las que deja SIA (BY_SIA).
const NOTE_TAGS = ['SITUACION INICIAL', 'MAJOR INCIDENT', 'ANALISIS', 'DIAGNOSTICO', 'ACT', 'INF', 'CALLOK', 'CALLKO', 'SERVREST'];
// Las notas que no se escriben a mano, ni con la etiqueta ni escrita delante: las deja SIA al hacer lo suyo.
// - [RECURRENCIA] y [ANTECEDENTES]: la pestaña Relaciones («Buscar relaciones»: recurrence.js, background.js);
// - [ACTUALIZAR ESCALADO]: al vincularla a un escalado (Relaciones, o unir en Escalar: escalation-link.js), y
//   [NUEVO ESCALADO], al crear uno desde cero en Escalar; [ESCALADO], la de antes, tampoco;
// - [RESOLUCION]: al resolver, con Resolver (resolve.js).
const RELATIONS = 'la pestaña Relaciones: usa «Buscar relaciones»';
const ESCALATE = 'SIA al vincularla a un escalado (Actualizar escalado) o al crearlo en Escalar (Nuevo escalado)';
const BY_SIA = {
  RECURRENCIA: ['recurrencia', RELATIONS], ANTECEDENTES: ['antecedentes', RELATIONS],
  ESCALADO: ['escalado', ESCALATE], 'ACTUALIZAR ESCALADO': ['escalado', ESCALATE], 'NUEVO ESCALADO': ['escalado', ESCALATE],
  RESOLUCION: ['resolución', 'Resolver, al resolverla'],
};
const SIA_PREFIX = /^\s*\[\s*(RECURRENCIA|ANTECEDENTES|ESCALADO|ACTUALIZAR\s+ESCALADO|NUEVO\s+ESCALADO|RESOLUCI.?N)\s*\]/i;
export const siaOnly = ([what, by]) => `La nota de ${what} la deja ${by}.`;
export const tabOnly = (what) => siaOnly([what, RELATIONS]);
export const RECURRENCE_ONLY = tabOnly('recurrencia');
export const BACKGROUND_ONLY = tabOnly('antecedentes');
// la etiqueta escrita delante, como la guarda SIA (sin tildes y con un espacio)
const prefixTag = (body) => body.match(SIA_PREFIX)?.[1].toUpperCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/\s+/g, ' ');
// las de una incidencia crítica (si es mayor incidente y el servicio restablecido): en otra no valen
export const CRITICAL_TAGS = new Set(['MAJOR INCIDENT', 'SERVREST']);
export const tagProblem = (tag, issue) => (CRITICAL_TAGS.has(tag) && issue && issue.priority !== 'CRITICAL'
  ? 'Las notas de incidente mayor y de servicio restablecido son solo de una incidencia crítica.' : null);

// Lo que llega para añadir una nota → { body, visibility, tag } o { error }.
export const noteInput = ({ body, visibility = 'internal', tag = null } = {}) => {
  if (typeof body !== 'string' || !body.trim()) return { error: 'Escribe la nota.' };
  if (!VISIBILITIES.includes(visibility)) return { error: 'Una nota es privada, interna o pública.' };
  const bySia = BY_SIA[tag] || BY_SIA[prefixTag(body)];
  if (bySia) return { error: siaOnly(bySia) };
  if (tag && !NOTE_TAGS.includes(tag)) return { error: 'Esa etiqueta no existe.' };
  return { body: body.trim(), visibility, tag: tag || null };
};

// note: { author_id, created_at } (como la devuelve platform_issue_notes).
// → null si se puede, o el motivo por el que no.
export const editProblem = (note, userId, now = new Date()) => {
  if (!note) return 'Esa nota ya no existe.';
  if (note.author_id !== userId) return 'Solo puedes editar tus propias notas.';
  if (now.getTime() - new Date(note.created_at).getTime() > EDIT_WINDOW_MS) return 'Una nota solo se puede editar durante las 24 horas siguientes a escribirla.';
  return null;
};
export const canEdit = (note, userId, now) => editProblem(note, userId, now) === null;

// Las notas de SIA con etiqueta, como notas de trabajo de Remedy («[ETIQUETA] texto», con su
// minuto local y su autor), para que Resolver y Escalar cuenten lo que ya está escrito en SIA y
// no solo lo de Remedy. Las privadas no cuentan: solo las ve quien las escribió.
// notes: como las devuelve platform_issue_notes.
const pad = (n) => String(n).padStart(2, '0');
const minuteOf = (iso) => {
  const d = new Date(iso);
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}`;
};
export const withTeamNotes = (issue, notes) => {
  const team = notes.filter((n) => n.tag && n.visibility !== 'private')
    .map((n) => ({ at: minuteOf(n.edited_at || n.created_at), who: n.author_name, text: `[${n.tag}] ${n.body}` }));
  if (!team.length) return issue;
  return { ...issue, worklog: [...(issue.worklog || []), ...team].sort((a, b) => a.at.localeCompare(b.at)) };
};

// La nota de trabajo de Remedy de una nota de SIA («[ETIQUETA] texto», interna o pública),
// o null si es privada: esa no sale de SIA.
export const remedyNote = ({ body, visibility, tag }) => (visibility === 'private' ? null : {
  'Detailed Description': tag ? `[${tag}] ${body}` : body,
  'View Access': visibility === 'public' ? 'Public' : 'Internal',
});
