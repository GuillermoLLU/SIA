// Escalar (#9, #117), sin DOM: el ticket de proveedor (formato y prefijos de hoy),
// la prioridad del Jira, los pasos y qué hace falta en cada uno. Los destinos
// llegan de fuera (el catálogo). Las notas del método las comprueba el bridge.

import { noteQuality } from './quality.js';

// Una clave de Jira (PROYECTO-número) o una incidencia de Remedy (INC y 12 dígitos).
const JIRA = /^[A-Z][A-Z0-9]*-\d+$/;
const REMEDY = /^INC\d{12}$/;

// Lo que se escribe hoy a mano en Remedy: prefijos («ITD:», «TEC:») y varios
// tickets juntos. → { tickets, bad }: los válidos ya limpios y lo que no lo es.
export const parseTickets = (raw) => {
  const parts = String(raw ?? '').toUpperCase().replace(/\b[A-Z]{2,6}\s*:\s*/g, ' ').split(/[\s,;|]+/).filter(Boolean);
  return { tickets: parts.filter((t) => JIRA.test(t) || REMEDY.test(t)), bad: parts.filter((t) => !JIRA.test(t) && !REMEDY.test(t)) };
};

// El ticket al que se vincula. state: empty | ok | bad | many; value: cómo se guardará.
export const ticketCheck = (raw) => {
  const text = String(raw ?? '').trim();
  if (!text) return { state: 'empty' };
  const { tickets, bad } = parseTickets(text);
  if (bad.length || !tickets.length) return { state: 'bad', bad: bad.join(' ') || text };
  if (tickets.length > 1) return { state: 'many', tickets };
  return { state: 'ok', value: tickets[0], changed: tickets[0] !== text };
};

// La prioridad del Jira según la categoría de SIGLO (proceso de soporte, 2.4).
export const JIRA_PRIORITIES = [
  { id: 'BLOCKER', label: 'Bloqueo', when: 'Bug repetitivo, más de 10.000 uds. afectadas o mayor incidente' },
  { id: 'CRITICAL', label: 'Crítico', when: 'Bloqueos o bugs que dejan el módulo inoperativo' },
  { id: 'HIGH', label: 'Muy importante', when: 'Otros fallos que afectan a la producción' },
  { id: 'MEDIUM', label: 'Importante', when: 'El resto de bugs que llegan como incidencia' },
];
export const jiraPriority = (priority) => (priority === 'CRITICAL' ? 'CRITICAL' : priority === 'HIGH' ? 'HIGH' : 'MEDIUM');


// Los requisitos de cada destino que abre un Jira (#172, campos de la #185). En todos, la prioridad;
// en los N3, además, si requiere llamada a N3, el artefacto y la versión del módulo, todo obligatorio. La descripción es el
// motivo (paso 3) y los logs aportados van con él, opcionales.
export const isN3 = (dest) => dest?.level === 'N3' && dest.opens === 'jira';
export const ARTIFACTS = ['SRV', 'WS', 'HHT', 'GUI', 'APK'];
export const N3_CALL = [{ id: 'yes', label: 'Sí' }, { id: 'no', label: 'No' }];
export const n3CallLabel = (id) => N3_CALL.find((c) => c.id === id)?.label || '';

// Con «Sí» a «¿Requiere llamada a N3?», los pasos a seguir, según la guardia N3 de cada equipo (del catálogo):
// - con tag de MoninBot (alertTag): lanzar «create alert» alertando al equipo con su tag; si además tiene teléfono de
//   respaldo (fallback), llamarlo solo si falla MoninBot;
// - con teléfonos de guardia (guardPhones): llamar a cada uno (con su etiqueta si hay varios);
// - sin guardia (noGuard), o de poco impacto (lowImpact, sin tag a propósito), se dice;
// - un N3 SISU sin tag aún: elegirlo en MoninBot. El resto, sin proceso definido. → [{ text, copy? }] | null
export const MONINBOT_COMMAND = 'create alert';
export const n3CallSteps = (dest) => {
  if (!isN3(dest)) return null;
  const phones = dest.guardPhones || [];
  const call = (p) => ({ text: p.fallback ? 'Solo si falla MoninBot, llama a la guardia' : `Llama a la guardia N3 de ${dest.module}${p.label ? ` (${p.label})` : ''}`, copy: p.phone });
  if (dest.alertTag) {
    return [{ text: 'Ejecuta en MoninBot el comando', copy: MONINBOT_COMMAND }, { text: `Alerta al equipo ${dest.module} con su tag de escalado`, copy: dest.alertTag }, ...phones.map(call)];
  }
  if (phones.length) return phones.map(call);
  if (dest.noGuard) return [{ text: `${dest.module} no tiene guardia N3` }];
  if (dest.lowImpact) return [{ text: 'Ejecuta en MoninBot el comando', copy: MONINBOT_COMMAND }, { text: `${dest.module} no tiene tag de escalado: es un módulo sin impacto operacional importante, así que la alerta no debe ser importante` }];
  if (dest.group === 'N3 SISU') return [{ text: 'Ejecuta en MoninBot el comando', copy: MONINBOT_COMMAND }, { text: `Alerta al equipo ${dest.module}: aún no tiene tag de escalado en SIA, elígelo en MoninBot` }];
  return null;
};

// A un equipo N3 SISU con prioridad Muy importante o más, el error se reporta además en el canal
// «Incidencias» de Teams: en Requisitos se recuerda, con el enlace (no bloquea).
export const TEAMS_INCIDENTS = 'https://teams.microsoft.com/l/channel/19%3Aa76b665c273f4473816c6eade175f010%40thread.tacv2/Incidencias?groupId=87582a03-d2bb-4fb1-827c-6227d80e4354&tenantId=c8e8bdb6-8e7c-41d5-bc41-37fff3c33b75';
const TEAMS_PRIORITIES = ['BLOCKER', 'CRITICAL', 'HIGH'];
// ERA (N3 Ambas) sigue las normas de reclamación de SISU.
export const isSisuTeam = (dest) => dest?.group === 'N3 SISU' || dest?.id === 'era';
export const reportsToTeams = (dest, priority) => isSisuTeam(dest) && TEAMS_PRIORITIES.includes(priority);

// El destino deja rastro en una herramienta (SIGLO o IOP abren su ticket). Si
// no (correo, fuera del mapa), conviene dejar la evidencia de cómo se escaló.
export const opensTicket = (dest) => !!dest && dest.opens !== 'none' && dest.via !== 'Correo';


// La búsqueda de escalados del mismo problema, al abrir Escalar (reunión del 17/11/2026): en SGA, del
// mismo centro; en SISU, del mismo módulo; y con el resumen parecido. No es la nota [RECURRENCIA], que
// es la de Remedy. Hasta tener la búsqueda en Jira, sobre los escalados abiertos de prueba, y el
// resumen no se compara. → [{ …escalado, why: [por qué ha salido] }]
const moduleOf = (issue) => String(issue.category ?? '').split('›').pop().trim();
export const findEscalations = (issue, open) => open
  .filter((o) => (issue.sisu ? o.module === moduleOf(issue) : o.center === issue.center))
  .map((o) => ({ ...o, why: [issue.sisu ? 'Mismo módulo' : 'Mismo centro', 'Resumen parecido'] }));

// La búsqueda de escalados parecidos en Jira (solo lectura, en el bridge: server/issues/jira-similar.js) mira en
// los proyectos del origen de la incidencia: sus N3, los de ambas y ITSMECOM. near: los proyectos del módulo de la
// incidencia (su módulo aparece en la categoría o en el resumen de Remedy), que salen antes. → { projects, near }
const SCOPE = { sisu: ['N3 SISU', 'N3 Ambas', 'N2'], sga: ['N3 SGA', 'N3 Ambas', 'N2'] };
export const searchScope = (issue, dests) => {
  const groups = SCOPE[issue.sisu ? 'sisu' : 'sga'], where = `${issue.category ?? ''} ${issue.text ?? ''}`.toLowerCase();
  const inScope = dests.filter((d) => groups.includes(d.group) && d.project);
  const uniq = (list) => [...new Set(list.map((d) => d.project))];
  return { projects: uniq(inScope), near: uniq(inScope.filter((d) => d.group !== 'N2' && d.module && where.includes(d.module.toLowerCase()))) };
};
// El destino del catálogo de un ticket de Jira: por su proyecto y, en ITSMECOM, por su Equipo Asignado.
export const destOfTicket = (t, dests) => dests.find((d) => d.project === t.project && (!d.team || d.team === t.team)) || null;

// La recomendación de escalado al que unirse, entre los parecidos de Jira (los del paso 1): solo uno y solo con
// confianza suficiente: del mismo centro y con el resumen parecido, o del mismo módulo y con al menos dos palabras del
// problema en común. Y claramente por delante del siguiente (si empatan, no se recomienda ninguno).
// found: [{ ticket, why: ['Mismo centro', 'Mismo módulo', 'Resumen parecido (a, b)'] }] → { ticket, reasons } | null
const wordsIn = (why) => { const r = why.find((w) => w.startsWith('Resumen parecido')); return !r ? 0 : (r.match(/\((.*)\)/)?.[1].split(',').length ?? 1); };
export const recommendTicket = (found) => {
  const scored = found.map((o) => {
    const why = o.why || [], center = why.includes('Mismo centro'), module = why.includes('Mismo módulo'), words = wordsIn(why);
    const sure = (center && words >= 1) || (module && words >= 2);
    return { o, sure, score: (center ? 4 : 0) + (module ? 2 : 0) + words };
  }).sort((a, b) => b.score - a.score);
  const [first, second] = scored;
  if (!first?.sure || (second && second.score >= first.score)) return null;
  return { ticket: first.o.ticket, reasons: first.o.why };
};

// La recomendación de equipo en «A quién»: SIA puntúa cada destino con lo que sabe y solo recomienda los que
// pasan el umbral de confianza (si ninguno llega, no recomienda nada). Las señales, de más a menos fuerte:
// - su módulo: el del destino sale en la categoría o en el resumen de Remedy de la incidencia (+3);
// - escalados parecidos abiertos en Jira (los del paso 1) que ya están en ese destino: con el resumen parecido,
//   +2 cada uno; solo del mismo centro, +0,5 (un centro tiene problemas de todo tipo);
// - lo que cubre según el catálogo (módulo y descripción) comparte palabras con el problema (+1 por palabra).
// Solo se puntúan los destinos del catálogo que abren Jira y son del origen de la incidencia o de ambos.
export const RECO_MIN = 3;        // por debajo, no hay confianza suficiente
export const RECO_HIGH = 5;       // desde aquí, confianza alta
const RECO_MAX = 3;               // como mucho, tres destinos
const RECO_NEAR = 0.6;            // y que no se queden muy por detrás del primero
const STOP = new Set(String.prototype.normalize.call(`incidencia incidencias prueba revisar escalar escalado centro centros reporta reportan indica indican error errores
  problema problemas fallo falla fallan funciona sistema cliente usuario usuarios desde para cuando donde todos todas este esta estos
  estas tras sobre entre hasta pero porque como tiene tienen hace hacen están puede pueden según buenas buenos tardes días gracias
  saludo saludos favor equipo taller reop ecom online returns almacen almacén tienda zara high medium critical requiere revisión
  desarrollo mismo misma todos sisu`, 'NFD').replace(/[̀-ͯ]/g, '').split(/\s+/));   // sin tildes, como fold
const fold = (s) => String(s ?? '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
const wordsOf = (s) => fold(s).split(/[^a-z0-9]+/).filter((w) => w.length >= 4 && !/^\d+$/.test(w) && !STOP.has(w));
// Las palabras del problema: lo que va tras « - » en el resumen de Remedy, lo que escribió el centro y el análisis.
export const problemWords = (issue, analysis = '') => {
  const [place, ...rest] = String(issue.text ?? '').split(' - ');
  const placeWords = new Set(wordsOf(place));
  return [...new Set(wordsOf(`${rest.join(' ')} ${issue.notes ?? ''} ${analysis}`))].filter((w) => !placeWords.has(w));
};
// found: los escalados parecidos de Jira (con su destino, dest) · analysis: el texto de la nota [ANALISIS].
// → [{ id, score, level: 'high' | 'mid', reasons: [texto] }], de más a menos confianza.
export const recommendDests = (issue, dests, found = [], analysis = '') => {
  const groups = SCOPE[issue.sisu ? 'sisu' : 'sga'], where = fold(`${issue.category ?? ''} ${issue.text ?? ''}`);
  const words = problemWords(issue, analysis);
  const scored = dests.filter((d) => groups.includes(d.group) && d.opens === 'jira').map((d) => {
    let score = 0;
    const reasons = [];
    if (d.module && d.group !== 'N2' && where.includes(fold(d.module))) { score += 3; reasons.push(`Es su módulo: ${d.module}`); }
    const like = found.filter((o) => o.dest === d.id);
    const close = like.filter((o) => o.why?.some((w) => w.startsWith('Resumen parecido')));
    if (close.length) { score += 2 * close.length; reasons.push(`Escalado parecido abierto: ${close.map((o) => o.ticket).join(', ')}`); }
    const sameCenter = like.filter((o) => !close.includes(o));
    if (sameCenter.length) { score += 0.5 * sameCenter.length; reasons.push(`Escalado abierto del mismo centro: ${sameCenter.map((o) => o.ticket).join(', ')}`); }
    const covers = new Set(wordsOf(`${d.module ?? ''} ${d.description ?? ''}`));
    const shared = words.filter((w) => covers.has(w));
    if (shared.length) { score += shared.length; reasons.push(`Cubre ${shared.map((w) => `«${w}»`).join(', ')}`); }
    return { id: d.id, score, reasons, own: reasons[0]?.startsWith('Es su módulo') };
  }).filter((r) => r.score >= RECO_MIN).sort((a, b) => b.score - a.score || b.own - a.own);   // a igualdad, el de su módulo
  const top = scored[0]?.score ?? 0;
  return scored.filter((r) => r.score >= top * RECO_NEAR).slice(0, RECO_MAX)
    .map(({ own, ...r }) => ({ ...r, level: r.score >= RECO_HIGH ? 'high' : 'mid' }));
};

// Los pasos del asistente, como los de Resolver. En el 1 se elige el flujo (reunión del 17/11/2026),
// los dos con el mismo aspecto: si alguna coincidencia es el mismo problema, se actualiza ese escalado
// con un comentario; si no, uno nuevo por los pasos 2 a 5.
export const FEED = 6;
export const REVIEW = 7;   // la segunda revisión: lo abierto en Jira en el proyecto elegido, tras «A quién»
// En el orden en que se recorren (la barra los enseña así).
export const STEPS = [
  { n: 1, title: 'Coincidencias' },   // ¿alguna es el mismo problema? Sí: actualizar; no: nuevo
  { n: 2, title: 'A quién' },
  { n: REVIEW, title: 'Segunda revisión' },
  { n: 3, title: 'Motivo' },
  { n: 4, title: 'Requisitos' },
  { n: 5, title: 'Resumen' },
  { n: FEED, title: 'Actualizar escalado' },
];
export const FLOWS = { link: [1, FEED], escalate: [1, 2, REVIEW, 3, 4, 5] };
export const LAST = 5;   // el resumen del escalado
export const titleOf = (n) => STEPS.find((s) => s.n === n)?.title;
const flowOf = (mode) => FLOWS[mode === 'link' ? 'link' : 'escalate'];
export const nextOf = (mode, n) => { const f = flowOf(mode); return f[f.indexOf(n) + 1] ?? null; };
export const prevOf = (mode, n) => { const f = flowOf(mode); return f[f.indexOf(n) - 1] ?? null; };

// Actualizar escalado: el comentario que se deja en el ticket (y en Remedy) al unirla, con lo nuevo de esta incidencia. Empieza
// escrito y se puede retocar. check: la comprobación del bridge (las notas de Remedy).
export const feedComment = (issue, check) => {
  const note = (k) => check.notes.find((n) => n.key === k)?.note?.text;
  return [
    `Nueva incidencia relacionada: ${issue.id}${issue.center ? ` (centro ${issue.center})` : ''}.`,
    note('initial') && `Situación inicial: ${note('initial')}`,
    note('analysis') && `Análisis: ${note('analysis')}`,
  ].filter(Boolean).join('\n\n');
};

const text = (v, k) => String(v[k] ?? '').trim();
const linkedRaw = (v) => text(v, v.linked === 'other' ? 'linkedOther' : 'linked');
export const destOf = (v, dests) => dests.find((d) => d.id === v.dest) || null;

// Lo que falta para salir del paso n → { field: el campo que se señala, text } | null.
// Al unir, un ticket válido; al escalar, el destino, el motivo, los requisitos del Jira (la prioridad
// y, en N3, la llamada y el artefacto) y, si no queda rastro en una herramienta, la evidencia.
export const stepMissing = (n, v, { dests }) => {
  if (n === 1 && v.mode === 'link') {
    const field = v.linked === 'other' ? 'linkedOther' : 'linked';
    if (!linkedRaw(v)) return { field, text: 'Elige el escalado para seguir' };
    return ticketCheck(linkedRaw(v)).state === 'ok' ? null : { field, text: 'Escribe una clave válida para seguir' };
  }
  if (n === FEED && !text(v, 'comment')) return { field: 'comment', text: 'Escribe el comentario para seguir' };
  if (n === 2 && !destOf(v, dests)) return { field: 'dest', text: 'Elige el equipo para seguir' };   // solo los del catálogo
  if (n === 3 && !text(v, 'reason')) return { field: 'reason', text: 'Cuenta el motivo para seguir' };
  if (n === 4) {
    const dest = destOf(v, dests);
    if (dest?.opens === 'jira' && !JIRA_PRIORITIES.some((p) => p.id === v.jiraPriority)) return { field: 'jiraPriority', text: 'Elige la prioridad para seguir' };
    if (isN3(dest) && !N3_CALL.some((c) => c.id === v.n3Call)) return { field: 'n3Call', text: 'Di si requiere llamada a N3 para seguir' };
    if (isN3(dest) && !ARTIFACTS.includes(v.artifact)) return { field: 'artifact', text: 'Elige el artefacto para seguir' };
    if (isN3(dest) && !text(v, 'version')) return { field: 'version', text: 'Escribe la versión para seguir' };
    if (!opensTicket(dest) && !text(v, 'sent')) return { field: 'sent', text: 'Cuenta qué has enviado para seguir' };
  }
  return null;
};

// Lo que se le puede pasar al técnico al salir del paso n (o al unir, en el 1): se puede seguir,
// pero avisando, como la nota breve de Resolver. → { title, text, ok } | null
// found: las coincidencias de la búsqueda al abrir (findEscalations).
export const priorityLabel = (id) => JIRA_PRIORITIES.find((p) => p.id === id)?.label || id;
export const stepWarning = (n, v, { dests, issue, found = [] }) => {
  if (n === 1 && v.mode === 'link') {
    const ticket = ticketCheck(linkedRaw(v)).value;
    return found.some((o) => o.ticket === ticket) ? null : { title: 'No está entre las coincidencias', ok: 'Unir igualmente',
      text: `¿${ticket} es el mismo problema?` };
  }
  if (n === 3 && noteQuality(v.reason).level === 'low') {
    return { title: 'Motivo muy breve', ok: 'Continuar', text: 'El destino puede devolverla.' };
  }
  const dest = destOf(v, dests);
  const due = jiraPriority(issue.priority);
  if (n === 4 && dest?.opens === 'jira' && v.jiraPriority && v.jiraPriority !== due) {
    return { title: 'Prioridad del Jira distinta', ok: 'Continuar',
      text: `Por su criticidad le toca «${priorityLabel(due)}»; has elegido «${priorityLabel(v.jiraPriority)}».` };
  }
  if (n === 4 && !opensTicket(dest) && noteQuality(v.sent).level === 'low') {
    return { title: 'Evidencia muy breve', ok: 'Continuar', text: 'Es la única prueba del escalado.' };
  }
  return null;
};

// El paso en el que se retoma un borrador: en el que se quedó, si los de antes siguen completos.
export const resumeStep = (saved, ctx) => {
  if (!saved) return 1;
  if (saved.mode === 'link') return Number(saved.step) === FEED && !stepMissing(1, saved, ctx) ? FEED : 1;
  const flow = FLOWS.escalate, step = flow.includes(Number(saved.step)) ? Number(saved.step) : 1;
  for (const n of flow.slice(0, flow.indexOf(step))) if (stepMissing(n, saved, ctx)) return n;
  return step;
};

// A quién va, para el aviso del final: el equipo o el ticket (ya limpio).
export const targetOf = (v, dests) => (v.mode === 'link' ? ticketCheck(linkedRaw(v)).value : destOf(v, dests)?.name || '');

// La segunda revisión: qué se mira en Jira del destino elegido (solo los que abren Jira): todo el proyecto, de todos
// los centros; en ITSMECOM, solo lo de su Equipo Asignado. → { project, team } | null
export const reviewScope = (issue, dest) => (dest?.opens !== 'jira' || !dest.project ? null : { project: dest.project, team: dest.team || '' });

// Los destinos que se escalan creando un Remedy (Maestros, con su formulario; Teleco): sin los pasos de SIA, un aviso
// con lo que hay que hacer y el Remedy creado, que va al nº de ticket de proveedor externo («ITS: MAE: INC…»).
export const byForm = (dest) => !!dest?.remedyTicket;
// raw: lo que escribe el técnico → { ok, value: «INC…» limpio, vendor: «MAE: INC…» } | { ok: false, text }
export const formTicketCheck = (dest, raw) => {
  const t = ticketCheck(raw);
  if (t.state === 'empty') return { ok: false, text: 'Escribe el ticket de Remedy que has creado.' };
  if (t.state !== 'ok' || !REMEDY.test(t.value)) return { ok: false, text: 'Tiene que ser una incidencia de Remedy: INC y 12 dígitos.' };
  return { ok: true, value: t.value, vendor: `${dest.vendorPrefix}: ${t.value}` };
};

// Una vez escalada, en Remedy: la incidencia pasa a Pendiente con el motivo «Acc. de proveedor externo» (una Resuelta,
// por la causa raíz, sigue Resuelta) y el nº de ticket de proveedor externo lleva el ticket con su etiqueta:
// - N3: «ITD: JIRA»; N2 Soporte Returns: «RTR: JIRA»; N2 Courier Support (TEC): «TEC: JIRA»; resto de N2: «ITS: JIRA»;
// - Maestros: «ITS: MAE: REMEDY»; Teleco: «teleco: REMEDY» (el Remedy creado); AS400: «ITS: AS4».
// Al unir a un escalado, la etiqueta del suyo (su destino, de las coincidencias; si no, por su proyecto).
// ticket: el que queda (resultTicket); found: las coincidencias. → { pending, reason, vendor } (vendor: '' si no lleva)
export const PENDING_REASON = 'Acc. de proveedor externo';
const jiraTag = (d) => (d.id === 'returns' ? 'RTR' : d.id === 'courier' ? 'TEC' : d.project === 'ITSMECOM' ? 'ITS' : 'ITD');
export const vendorTicketOf = (v, dests, ticket, found = []) => {
  if (v.mode === 'link') {
    if (!ticket || REMEDY.test(ticket)) return '';
    const d = destOf({ dest: found.find((o) => o.ticket === ticket)?.dest }, dests) || dests.find((x) => x.project === ticket.split('-')[0]);
    return `${d ? jiraTag(d) : 'ITD'}: ${ticket}`;
  }
  const dest = destOf(v, dests);
  if (!dest) return '';
  if (dest.vendorTag) return dest.vendorTag;
  if (byForm(dest)) return text(v, 'formTicket') ? `${dest.vendorPrefix}: ${text(v, 'formTicket')}` : '';
  return dest.opens === 'jira' && ticket ? `${jiraTag(dest)}: ${ticket}` : '';
};
// (Aún no se enseña ni se escribe: es lo que hará SIA cuando escriba en Remedy.)
export const remedyUpdate = (v, dests, ticket, rootCause, found = []) => ({ pending: v.mode === 'link' || !rootCause, reason: PENDING_REASON, vendor: vendorTicketOf(v, dests, ticket, found) });

// El ticket que queda al acabar → { ticket, sample } | null. Al unir, el elegido. Al escalar,
// hasta conectar Jira, uno de ejemplo con la forma que tendrá, {PROYECTO}-{4 cifras al azar} (sample:
// true); sin herramienta, ninguno. random: para fijarlo en los tests.
export const resultTicket = (v, dests, random = Math.random) => {
  if (v.mode === 'link') return { ticket: ticketCheck(linkedRaw(v)).value, sample: false };
  const dest = destOf(v, dests);
  if (byForm(dest) && text(v, 'formTicket')) return { ticket: text(v, 'formTicket'), sample: false };   // el Remedy creado
  if (dest?.opens === 'jira') return { ticket: `${dest.project}-${1000 + Math.floor(random() * 9000)}`, sample: true };
  if (dest?.opens === 'remedy') return { ticket: 'INC000000000000', sample: true };
  return null;
};

// Al crear un escalado N3 de SGA o de Ambas (salvo ERA, que va como SISU) Crítico o Muy importante (o Bloqueo): el
// grupo de escalado que hay que crear en Teams, «N3 - {módulo} - {Jira} - {Remedy}», y quién va en él como mínimo:
// quien conteste al teléfono en desarrollo N3, los fijos, Vanessa González solo en las críticas, el técnico o técnicos
// de soporte y, en EWMS, Ismael Bralo. → { name, people: [texto] } | null
const GROUP_FIXED = ['José Manuel Ferro Gorís', 'Emilio José Rocha Souto', 'Javier Varela González', 'Rubén Muiño'];
export const escalationGroup = (v, dests, issue, ticket) => {
  const dest = destOf(v, dests);
  if (v.mode === 'link' || !ticket || !['N3 SGA', 'N3 Ambas'].includes(dest?.group) || isSisuTeam(dest) || !TEAMS_PRIORITIES.includes(v.jiraPriority)) return null;
  const critical = v.jiraPriority !== 'HIGH';
  return {
    name: `N3 - ${dest.module} - ${ticket} - ${issue.id}`,
    people: [
      'Un miembro del equipo de desarrollo N3: el que conteste al teléfono',
      ...GROUP_FIXED,
      ...(critical ? ['Vanessa González Fernández (por ser crítica)'] : []),
      'El técnico o técnicos de soporte que vayan a tratar la incidencia',
      ...(dest.id === 'sgaewmsap' ? ['Ismael Bralo (por ser de EWMS)'] : []),
    ],
  };
};

// Al crear el escalado a un equipo N3 SISU con prioridad Muy importante o más (reportsToTeams), el
// mensaje para el canal de Incidencias de Teams: «P{1|2} - Jira - Remedy - resumen del Remedy». P1 si es
// Crítico (o Bloqueo), P2 si es Muy importante. → texto | null
export const teamsReport = (v, dests, issue, ticket) => {
  if (v.mode === 'link' || !ticket || !reportsToTeams(destOf(v, dests), v.jiraPriority)) return null;
  return `P${v.jiraPriority === 'HIGH' ? 2 : 1} - ${ticket} - ${issue.id} - ${issue.text || ''}`.trim();
};
