// Las issues de una persona: la foto de la fuente (Remedy o el CSV, remedy-source.js) más
// quién ha cogido qué, que lleva la base de la instancia (platform_*). Todo
// con el JWT de quien actúa; «coger» es un simulacro: se da por hecho que
// SIGLO la asigna en Remedy.
import { queue } from './queue.js';
import { loadRules, ruleById } from './rules.js';
import { deskOf, brief, canTake, MAX_DOING } from './desk.js';
import { today, history, dayKey } from './stats.js';
import { cleanFields, cleanFile, MAX_IMAGES, MAX_TEXT, fail } from './draft.js';
import { resolveDraft, checkResolve, OPEN, lastByKey, resolvedValues, resolutionMessage } from './resolve.js';
import { escalateCheck, checkEscalate, cleanEscalate, ESCALABLE, NEW_TAG, newEscalationNote, jiraBackgroundLine, withJiraBackground, n3Categorization } from './escalate.js';
import { timeline } from './timeline.js';
import { editProblem, withTeamNotes, remedyNote, tagProblem } from './notes.js';
import { forGroups, originArg } from './origin.js';
import { teamTransfer } from './team-transfer.js';
import { jiraKeys, jiraKey } from '../shared/jira.js';
import { teamEscalations } from './escalations.js';
import { searchIssues } from './search.js';
import { takeValues, startSteps, START_TAG } from './take.js';
import { recurrenceOf, searchFilters, groupPlan, centerNames, noRecurrenceNote, cardOf } from './recurrence.js';
import { DONE, PERIODS, periodOf, backgroundOf, groupBackground, groupBackgroundNote, relatedBackgroundNote, noBackgroundNote } from './background.js';
import { splitTitle, titleMax, cleanCategorization, categorizationValues, catalogFor, categorizationMissing, isRequest, bugLocked, bugProblem } from './categorization.js';
import { groupEscalations, linkValues, linkNote, jiraComment, ticketOf, isFinal, finalText, DONE_REMEDY, LINK_TAG, LINK_NOTES, LINKABLE, VENDOR_REASON, centerNotice, reopenTransition, diagnosisFromJira, closingComment, withDiagnosisPrefix } from './escalation-link.js';

const WEEKS = 12;
const MAX_RELATE = 20;   // incidencias que se relacionan de una vez

// jira: el vigía de Jira (jira-watch.js), con lo último que sabe de los escalados;
// jiraUrl(): la base de Jira de la persona, para enlazar cada ticket. jiraApi: Jira (metrics/jira.js), para
// el detalle del escalado de su grupo y comentarlo al vincular, si jiraComments() (de momento, solo con el Sandbox).
// now: el reloj (inyectable en pruebas). «Ahora» es ahora: la foto de Remedy
// solo dice de cuándo son los datos (taken); lo medido en SIA se mide a día de hoy.
const NO_JIRA = { states: () => new Map(), checkedAt: () => null, check: async () => {} };

const NO_JIRA_API = { ready: () => false, detail: async () => null, comment: async () => null, transitions: async () => [], transition: async () => null };

export const createIssuesService = ({ source, platform, drafts, jira = NO_JIRA, jiraUrl = () => '', jiraApi = NO_JIRA_API, jiraComments = () => false, now = () => new Date() }) => {
  // la foto, lo cogido en SIA y las reglas de priorización
  const snapshot = async (jwt) => {
    await source.fresh();
    const { taken, issues } = source.load();
    const [claims, rules] = await Promise.all([platform.rpc(jwt, 'platform_issue_claims'), loadRules(platform, jwt)]);
    return { taken, issues, claims, claimed: new Set(claims.map((c) => c.issue_id)), rules, now: now() };
  };
  // la cola de una regla; con groups (los proyectos de alguien), solo la de sus orígenes
  const queueOf = ({ issues, claimed, rules, now }, ruleId, groups) => queue(forGroups(issues, groups), claimed, now, ruleById(rules, ruleId).criteria);
  // el histórico de una issue: sus movimientos y notas, unidos por orden
  const timelineOf = async (jwt, id) => {
    const [events, notes] = await Promise.all([platform.rpc(jwt, 'platform_issue_events', { p_issue: id }), platform.rpc(jwt, 'platform_issue_notes', { p_issue: id })]);
    return timeline(events, notes);
  };

  // El borrador es una ayuda: si la BBDD local no se pudo abrir (drafts null) o
  // falla, Resolver sigue; leer da «sin borrador» y guardar, un 503 que la web
  // enseña en el pie.
  const store = () => {
    if (!drafts) throw fail('La BBDD local de borradores no está disponible.', 503);
    return drafts;
  };
  const write = (fn) => {
    try { return fn(store()); } catch (e) { throw e.status ? e : fail('No se ha podido guardar en la BBDD local de borradores.', 503); }
  };
  const quiet = (fn, fallback) => { try { return fn(store()); } catch { return fallback; } };

  // Resolver (y su borrador) solo sobre una issue de la foto, mía y aún abierta:
  // la web lo enseña así, pero el bridge no se fía de lo que le llegue. Sus notas
  // del método son las de Remedy más las de SIA con etiqueta (notes.js).
  const mine = async ({ user, accessToken: jwt }, id, verb) => {
    const { issues, claims } = await snapshot(jwt);
    const issue = issues.find((i) => i.id === id);
    if (!issue) throw fail('Esa incidencia ya no está en la foto.', 404);
    if (!deskOf(issues, user, claims).some((i) => i.id === id)) throw fail(`Solo puedes ${verb} tus incidencias.`, 403);
    return withTeamNotes(issue, await platform.rpc(jwt, 'platform_issue_notes', { p_issue: id }));
  };
  const resolvable = async (who, id) => {
    const issue = await mine(who, id, 'resolver');
    if (!OPEN.has(issue.status)) throw fail('Esta incidencia ya está resuelta o cerrada.', 409);
    return issue;
  };
  // Escalar, igual, en una que se trabaja o ya Resuelta (por la causa raíz)
  // Escalada a un N3 o unida a un escalado de un N3 (level): la etiqueta ITD y, si no es una petición, categorizada en
  // Remedy como bug del sistema (escalate.js) → { categorized, warning? }
  const categorizeAsBug = async (issue, level) => {
    const request = isRequest(issue.serviceType);
    const bug = n3Categorization(level, request, issue.tags);
    if (!bug) return { categorized: false };
    try { return { categorized: (await source.write(issue.id, bug)) && !request }; } catch (e) {
      return { categorized: false, warning: `No se pudo categorizar como bug del sistema en Remedy: ${e.message}` };
    }
  };
  // lo hecho al unir o vincular, con la categorización de bug (y su aviso, si no se pudo)
  const withBug = (done, bug) => ({ ...done, ...(bug.categorized ? { categorized: true } : {}),
    ...(bug.warning ? { warning: [done.warning, bug.warning].filter(Boolean).join(' ') } : {}) });
  // Al crear un escalado nuevo: la nota [ANTECEDENTES] de «Buscar relaciones», con lo buscado en Jira al escalar
  // (escalate.js). La de SIA se edita si es mía y está en plazo (notes.js editProblem); si no (de otra persona, pasado
  // el plazo o solo en Remedy), se deja una nueva con lo que decía y lo de Jira. En Remedy, que no edita notas, va como
  // una nueva → { how: 'edited' | 'added', warning? }
  const completeBackground = async ({ user, accessToken: jwt }, issue, jiraFound) => {
    const line = jiraBackgroundLine(jiraFound);
    const mineNow = (await platform.rpc(jwt, 'platform_issue_notes', { p_issue: issue.id }))
      .filter((n) => n.tag === 'ANTECEDENTES' && !editProblem(n, user.id, now()))
      .sort((a, b) => String(b.created_at).localeCompare(String(a.created_at)))[0];
    if (mineNow) {
      const body = withJiraBackground(mineNow.body, line);
      await platform.rpc(jwt, 'platform_edit_issue_note', { p_note: mineNow.id, p_body: body });
      try { await source.note(issue.id, remedyNote({ body, visibility: 'internal', tag: 'ANTECEDENTES' })); } catch (e) {
        return { how: 'edited', warning: `Antecedentes completados en SIA, pero no en Remedy: ${e.message}` };
      }
      return { how: 'edited' };
    }
    const before = escalateCheck(issue).background?.text || '';
    const saved = await addNote({ user, accessToken: jwt }, issue.id, { body: withJiraBackground(before, line), visibility: 'internal', tag: 'ANTECEDENTES' });
    return { how: 'added', ...(saved.warning ? { warning: saved.warning } : {}) };
  };
  // Lo que le falta a su categorización para resolverla (categorization.js): con el catálogo de Remedy si lo hay; si no se
  // puede leer, solo el título
  const categorizationGaps = async (issue) => {
    let catalog = null;
    try { catalog = await source.catalogs(); } catch { /* sin Remedy ahora: solo el título */ }
    return categorizationMissing(issue, catalog);
  };
  const escalable = async (who, id) => {
    const issue = await mine(who, id, 'escalar');
    if (!ESCALABLE.has(issue.status)) throw fail('Esta issue ya espera a un tercero o está cerrada.', 409);
    return issue;
  };

  // Una nota (privada, interna o pública, con su etiqueta o sin ella: notes.js) → { id, remedy, started?, warning? }.
  // La interna o pública va también a Remedy (remedy: si ha llegado); si no la acepta, se queda en SIA y se avisa (warning),
  // sin error: reintentarla la duplicaría en SIA. La de situación inicial empieza el trabajo: una
  // Asignada pasa a En curso en Remedy (take.js; started: la issue ha cambiado, la web la relee).
  const addNote = async ({ user, accessToken: jwt }, id, note) => {
    const problem = tagProblem(note.tag, source.load().issues.find((i) => i.id === id));
    if (problem) throw fail(problem);
    const noteId = await platform.rpc(jwt, 'platform_add_issue_note', { p_issue: id, p_body: note.body, p_visibility: note.visibility, p_tag: note.tag });
    const values = remedyNote(note);
    if (!values) return { id: noteId, remedy: false };
    const issue = source.load().issues.find((i) => i.id === id);
    let remedy;
    try { remedy = await source.note(id, values); } catch (e) {
      return { id: noteId, remedy: false, warning: `Nota guardada en SIA, pero no en Remedy: ${e.message}` };
    }
    const steps = remedy && note.tag === START_TAG && issue ? startSteps(issue, user.name) : [];
    try {
      for (const values of steps) await source.write(id, values);
    } catch (e) {
      return { id: noteId, remedy, started: false, warning: `Nota guardada, pero Remedy no ha pasado ${id} a En curso: ${e.message}` };
    }
    return { id: noteId, remedy, ...(steps.length ? { started: true } : {}) };
  };

  // El plan de relacionar (recurrencePlan y relateRecurrence): las elegidas de la foto y sus relaciones en
  // Remedy ahora mismo; chosen, la padre que elige el técnico en un grupo nuevo
  // mode: 'recurrence' (las elegidas, abiertas de la foto) o 'background' (resueltas o cerradas del periodo,
  // de Remedy; antes, la recurrencia tiene que estar hecha). La nota, la de cada paso.
  const NO_REMEDY = 'Las relaciones van en Remedy: configúralo en ⚙️ Configuración → Conexiones → Remedy.';
  const planOf = async (who, id, { to, parent: chosen = '', days } = {}, mode = 'recurrence') => {
    if (!Array.isArray(to) || !to.length || to.length > MAX_RELATE || to.some((x) => typeof x !== 'string')) {
      throw fail(`Elige entre 1 y ${MAX_RELATE} incidencias para relacionar.`);
    }
    const issue = await mine(who, id, 'relacionar');
    const background = mode === 'background';
    if (background) mustHaveRecurrence(issue);
    const { issues } = source.load();
    const pool = background ? await source.resolved(periodOf(days)) : issues;
    if (!pool) throw fail(NO_REMEDY, 409);
    const targets = [...new Set(to)].filter((x) => x !== id).map((x) => pool.find((i) => i.id === x) || x);
    const gone = targets.filter((t) => typeof t === 'string');
    if (gone.length) throw fail(`${background ? 'Ya no están entre las resueltas del periodo' : 'Ya no están en la foto'}: ${gone.join(', ')}.`, 409);
    if (!targets.length) throw fail('Una incidencia no se relaciona consigo misma.');
    const relations = await source.relations([id, ...targets.map((t) => t.id)]);
    if (!relations) throw fail(NO_REMEDY, 409);
    const plan = groupPlan(issue, targets, relations, { chosen: typeof chosen === 'string' ? chosen : '' });
    if (plan.problem) throw fail(plan.problem, 409);
    const names = centerNames([...issues, ...pool]);
    const members = [issue, ...targets].map((m) => ({ ...brief(m), centerName: names.get(m.center) || '', ...relations.get(m.id) }));
    return { ...plan, ...(background ? { note: relatedBackgroundNote(targets, plan) } : {}), members };
  };
  // Escribir en Remedy lo confirmado y dejar la nota de su paso (tag) → { ok, kind, parent, links, next?, warning? }
  const relateWith = async (who, id, body, mode) => {
    const plan = await planOf(who, id, body, mode);
    const done = [];
    for (const [child, parent] of plan.links) {
      let ok;
      try { ok = await source.relate(child, parent); } catch (e) {
        throw fail(`${done.length ? `Relacionadas: ${done.join(', ')}. ` : ''}No se pudo relacionar ${child} con ${parent}: ${e.message}`, e.status || 503);
      }
      if (!ok) throw fail(NO_REMEDY, 409);
      done.push(child);
    }
    const note = await addNote(who, id, { body: plan.note, visibility: 'internal', tag: mode === 'background' ? 'ANTECEDENTES' : 'RECURRENCIA' });
    return { ok: true, kind: plan.kind, parent: plan.parent, links: plan.links, ...(note.warning ? { warning: note.warning } : {}) };
  };

  // Los pasos del método en la pestaña Relaciones: la recurrencia está hecha si está relacionada o tiene su
  // nota; los antecedentes, si tienen la suya (issue.worklog: las de Remedy y las de SIA, notes.js)
  const stepsOf = (issue) => {
    const last = lastByKey(issue.worklog);
    return { recurrence: !!(issue.parent || issue.children?.length || last.recurrence), background: !!last.background, backgroundNote: last.background?.text || null };
  };
  const mustHaveRecurrence = (issue) => {
    if (!stepsOf(issue).recurrence) throw fail('Primero, la recurrencia: relaciónala o marca «Sin recurrencia».', 409);
  };
  // Los antecedentes que ya tiene su grupo en Remedy ahora: las de su grupo resueltas o cerradas → { root, found }
  const groupDone = async (id) => {
    const rel = await source.relations([id]);
    if (!rel) return { root: '', found: [] };
    const mineRel = rel.get(id);
    const root = mineRel.parent || (mineRel.children.length ? id : '');
    if (!root) return { root: '', found: [] };
    const children = root === id ? mineRel.children : (await source.relations([root])).get(root).children;
    const found = await source.incidents([root, ...children].filter((x) => x !== id));
    return { root, found: [...found.values()].filter((i) => DONE.has(i.status)) };
  };
  // Lo que toca después de la recurrencia: nada si ya hay antecedentes; registrar los del grupo, o buscarlos
  const nextAfterRecurrence = async (who, id) => {
    const issue = await mine(who, id, 'mirar');
    if (stepsOf(issue).background) return null;
    return (await groupDone(id)).found.length ? 'register' : 'search';
  };

  // La pestaña Relaciones → lo de la recurrencia (recurrence.js), con su grupo completo (las que la foto no
  // tiene, de Remedy: así se sabe cuáles están resueltas), editable (de mi mesa), los pasos hechos y los
  // antecedentes que ya tiene su grupo (background.js)
  // Su grupo de recurrencia, con las que no están en la foto pedidas a Remedy → { group (para el grafo),
  // members: las del grupo que se conocen, enteras (con su número de proveedor) }
  const groupMembers = async (issue, issues, group = recurrenceOf(issue, issues).group) => {
    if (!group) return { group, members: [] };
    const ids = [group.parent, ...group.children].map((n) => n.id);
    const missing = [group.parent, ...group.children].filter((n) => n.missing).map((n) => n.id);
    let found = new Map();
    if (missing.length) {
      try { found = await source.incidents(missing); } catch { /* sin Remedy ahora: van solo con su número */ }
      const names = centerNames([...issues, ...found.values()]);
      const fill = (n) => (found.has(n.id) ? cardOf(issue, names)(found.get(n.id)) : n);
      group = { parent: fill(group.parent), children: group.children.map(fill) };
    }
    const byId = new Map(issues.map((i) => [i.id, i]));
    return { group, members: ids.map((m) => (m === issue.id ? issue : byId.get(m) || found.get(m))).filter(Boolean) };
  };

  // Vincular una incidencia a un escalado (el de su grupo, desde Relaciones, o el elegido al unir en Escalar):
  // ticket { key, jira }; note, la de [ACTUALIZAR ESCALADO]; comment, el del Jira (solo si jiraComments(), de
  // momento con el Sandbox). En Remedy, la clave delante en el número de proveedor, Pendiente de proveedor y el
  // aviso público al centro (escalation-link.js) → { ok, key, vendor, jira: 'commented' | 'skipped', warning? }
  // que el ticket siga vivo: en Jira (sin poder mirarlo, no se vincula) o, una INC, en Remedy; si no, lanza
  const checkTicket = async ({ key, jira }) => {
    if (jira) {
      if (!jiraApi.ready()) throw fail('Para vincular hay que comprobar en Jira que el escalado sigue vivo: configura Jira en ⚙️ Credenciales → Jira o enciende el Sandbox.', 409);
      const found = await jiraApi.detail(key);
      if (!found) throw fail(`${key} no existe en Jira (o no se puede ver): no se vincula.`, 409);
      if (isFinal(found)) throw fail(finalText(key, found.status), 409);
    } else {
      const other = (await source.incidents([key])).get(key);
      if (!other) throw fail(`${key} no existe en Remedy: no se vincula.`, 409);
      if (DONE_REMEDY.has(other.status)) throw fail(finalText(key, DONE_REMEDY.get(other.status)), 409);
    }
  };
  const linkTo = async (who, issue, ticket, { note, comment, checked = false }) => {
    const { key } = ticket;
    if (!checked) await checkTicket(ticket);
    const values = linkValues(issue, key);
    if (!(await source.write(issue.id, values))) throw fail('Vincular escribe en Remedy: configúralo en ⚙️ Configuración → Conexiones (o enciende el Sandbox).', 409);
    const saved = await addNote(who, issue.id, { body: note, visibility: 'internal', tag: LINK_TAG });
    const warnings = saved.warning ? [saved.warning] : [];
    // el aviso al centro (nota pública), como al crear un escalado
    const notice = centerNotice(issue, { how: 'update', key });
    if (notice) { const sent = await addNote(who, issue.id, { body: notice, visibility: 'public', tag: null }); if (sent.warning) warnings.push(sent.warning); }
    let jira = 'skipped';
    if (ticket.jira && jiraComments() && jiraApi.ready()) {
      try { await jiraApi.comment(key, comment); jira = 'commented'; } catch (e) { warnings.push(`Vinculada en Remedy, pero no se pudo comentar en ${key}: ${e.message}`); }
    }
    return { ok: true, key, vendor: values['Vendor Ticket Number'], jira, notified: !!notice, ...(warnings.length ? { warning: warnings.join(' ') } : {}) };
  };

  // El estado en Jira de cada escalado: jira { key, status, final } | { missing: true } (no existe) | null (sin
  // Jira o sin respuesta: no se sabe si está vivo)
  const withJiraState = (escalations) => Promise.all(escalations.map(async (e) => {
    if (!jiraApi.ready()) return { ...e, jira: null };
    try {
      const j = await jiraApi.detail(e.key);
      return { ...e, jira: j ? { key: j.key, status: j.status, final: isFinal(j) } : { missing: true } };
    } catch { return { ...e, jira: null }; }
  }));

  const relationsTab = async ({ user, accessToken: jwt }, issue, issues, claims) => {
    const rec = recurrenceOf(issue, issues);
    const notes = await platform.rpc(jwt, 'platform_issue_notes', { p_issue: issue.id });
    const { group, members } = await groupMembers(issue, issues, rec.group);
    const steps = stepsOf(withTeamNotes(issue, notes));
    return {
      ...rec,
      group,
      // los Jira de las de su grupo, con su estado en Jira: para vincularla a uno vivo (escalation-link.js)
      escalations: await withJiraState(groupEscalations(issue, members)),
      editable: deskOf(issues, user, claims).some((i) => i.id === issue.id),
      steps: { recurrence: steps.recurrence, background: steps.background },
      background: { found: groupBackground(group, issue.id), note: steps.backgroundNote, periods: PERIODS },
    };
  };

  return {
    // → { taken, free, next, maxDoing, canTake, desk, today, history, escalations }
    // (escalations: los del equipo con su Jira y cuándo se miró Jira, escalations.js)
    async desk({ user, accessToken: jwt }) {
      const snap = await snapshot(jwt);
      const { taken, issues, claims, now } = snap;
      const since = new Date(now.getTime() - WEEKS * 7 * 86400000).toISOString();
      const [transfers, events] = await Promise.all([platform.rpc(jwt, 'platform_my_transfers'), platform.rpc(jwt, 'platform_my_issue_events', { p_since: since })]);
      const mine = queueOf(snap, user.rule, user.groups);   // la que le toca: sin coger, de sus orígenes y en el orden de su regla
      const desk = deskOf(issues, user, claims, transfers);
      const nextIssue = mine.length ? issues.find((i) => i.id === mine[0]) : null;
      return {
        taken,
        free: mine.length,   // lo que puede coger: solo de sus orígenes
        next: nextIssue ? brief(nextIssue) : null,
        maxDoing: MAX_DOING,
        canTake: canTake(desk),
        desk: desk.map(brief),
        today: today(desk, dayKey(now)),
        history: history(events, new Map(issues.map((i) => [i.id, i])), now, WEEKS),
        escalations: { checkedAt: jira.checkedAt(), items: teamEscalations(issues, claims, jira.states(), user, jiraUrl()) },
      };
    },
    // mirar Jira ahora (Refrescar), sin esperar a la media hora → { checkedAt }
    async checkJira() {
      await jira.check();
      return { checkedAt: jira.checkedAt() };
    },
    // el equipo de Issues, sin mí, con sus proyectos (a quién se puede traspasar según el origen)
    async teammates({ user, accessToken: jwt }) {
      return (await platform.rpc(jwt, 'platform_issue_teammates')).filter((t) => t.id !== user.id);
    },
    // la base se queda con la primera libre que nadie tenga → id | null. La cola, en el orden
    // de la regla de la persona (user.rule, de su rol o personalizada). En Remedy pasa a su
    // nombre, aún Asignada (take.js); si Remedy no lo acepta, vuelve a la cola y llega su motivo.
    async next({ user, accessToken: jwt }) {
      const snap = await snapshot(jwt);
      if (!canTake(deskOf(snap.issues, user, snap.claims))) throw fail(`Ya tienes ${MAX_DOING} en curso: resuelve alguna antes de coger otra.`, 409);
      const candidates = queueOf(snap, user.rule, user.groups);   // solo lo de sus orígenes
      const id = (await platform.rpc(jwt, 'platform_claim_next_issue', { p_candidates: candidates.slice(0, 500) })) || null;
      const values = id && takeValues(snap.issues.find((i) => i.id === id), user.name);
      if (values) {
        try { await source.write(id, values); } catch (e) {
          await platform.rpc(jwt, 'platform_release_issue', { p_issue: id });
          throw fail(`No se ha podido coger ${id}: ${e.message}`, e.status || 503);
        }
      }
      return id;
    },
    // Traspasarla a otro equipo (team-transfer.js): en Remedy, lo de ese equipo (origen, tipo, etiqueta o grupo), su nota
    // y, si sale de la cola o se ha elegido devolverla (release, en SISU y SGA), en SIA deja de ser de quien la tenía
    // → { ok, team, left, warning? }. Sin Remedy no se traspasa.
    async transferTeam(who, id, { team, note, release = false } = {}) {
      const issue = await mine(who, id, 'traspasar');
      if (typeof note !== 'string' || note.length > MAX_TEXT) throw fail('La nota del traspaso no es válida.');
      const t = teamTransfer(team, issue, note, { release });
      if (t.error) throw fail(t.error);
      let written;
      try { written = await source.write(id, t.values); } catch (e) { throw fail(`Remedy no ha aceptado el traspaso a ${t.name}: ${e.message}`, e.status || 503); }
      if (!written) throw fail('Traspasar a otro equipo cambia la incidencia en Remedy: configúralo en ⚙️ Configuración → Conexiones (o enciende el Sandbox).', 409);
      const saved = await addNote(who, id, t.note);
      const warnings = saved.warning ? [saved.warning] : [];
      // deja de ser suya en SIA solo si sale de la cola o ha elegido devolverla
      if (t.leaves) try { await platform.rpc(who.accessToken, 'platform_release_issue', { p_issue: id }); } catch { /* no la tenía cogida en SIA */ }
      return { ok: true, team: t.name, left: t.leaves, ...(warnings.length ? { warning: warnings.join(' ') } : {}) };
    },
    // devolverla a la cola, con su justificación: queda como nota interna (en SIA y en Remedy) → { ok, warning? }
    async release(who, id, { reason } = {}) {
      if (typeof reason !== 'string' || !reason.trim() || reason.length > MAX_TEXT) throw fail('Escribe por qué la devuelves a la cola.');
      await platform.rpc(who.accessToken, 'platform_release_issue', { p_issue: id });
      const saved = await addNote(who, id, { body: `Devuelta a la cola: ${reason.trim()}`, visibility: 'internal', tag: null });
      return { ok: true, ...(saved.warning ? { warning: saved.warning } : {}) };
    },
    // quedarse con una que tiene otra persona (o nadie) en SIA: pasa a mi mesa; la base mira el origen.
    // En Remedy, a mi nombre y en el estado en que estaba; si no lo acepta, sigue siendo mía en SIA y se dice.
    async take({ user, accessToken: jwt }, id) {
      const { issues } = source.load();
      await platform.rpc(jwt, 'platform_take_issue', { p_issue: id, ...originArg(issues, id) });
      const issue = issues.find((i) => i.id === id);
      const values = issue && takeValues(issue, user.name);
      if (!values) return;
      try { await source.write(id, values); } catch (e) {
        throw fail(`${id} ya es tuya en SIA, pero Remedy no la ha cambiado: ${e.message}`, e.status || 503);
      }
    },
    // a un compañero de Issues; el motivo queda como nota del traspaso
    // con el origen de la issue: la base solo la deja pasar a quien tiene ese conocimiento
    transfer: ({ accessToken: jwt }, id, { to, comment }) =>
      platform.rpc(jwt, 'platform_transfer_issue', { p_issue: id, p_to: to, p_comment: comment, ...originArg(source.load().issues, id) }),
    addNote,
    // editar una nota propia, dentro de su plazo (notes.js) → { ok } | { error }
    async editNote({ user, accessToken: jwt }, id, noteId, body) {
      const notes = await platform.rpc(jwt, 'platform_issue_notes', { p_issue: id });
      const problem = editProblem(notes.find((n) => n.id === noteId), user.id, now());
      if (problem) return { error: problem };
      await platform.rpc(jwt, 'platform_edit_issue_note', { p_note: noteId, p_body: body });
      return { ok: true };
    },
    // su histórico en SIA: movimientos y notas, por orden (timeline.js)
    timeline: ({ accessToken: jwt }, id) => timelineOf(jwt, id),
    // → { issue (con claimedBy), recurrence, timeline } | null si ya no está en la foto. recurrence: la pestaña
    // Recurrencia (recurrence.js) y si se enlaza desde aquí (editable: de mi mesa)
    async get({ user, accessToken: jwt }, id) {
      const { issues, claims } = await snapshot(jwt);
      const issue = issues.find((i) => i.id === id);
      if (!issue) return null;
      const holder = claims.find((c) => c.issue_id === id);
      // su escalado (el primer Jira de su número de proveedor), con lo último que sabe el vigía: si está resuelto, en
      // la pantalla se ofrece establecer el diagnóstico o reabrirlo
      const key = issue.status === 'PENDING' ? jiraKey(issue.vendorTicket)?.key : null;
      return {
        issue: { ...issue, claimedBy: holder ? { id: holder.user_id, name: holder.user_name, at: holder.claimed_at } : null,
          ...(key ? { jira: { key, state: 'open', ...jira.states().get(key) } } : {}) },
        recurrence: await relationsTab({ user, accessToken: jwt }, issue, issues, claims),
        timeline: await timelineOf(jwt, id),
      };
    },
    // El escalado de su grupo: el detalle del Jira (del de Credenciales o el del Sandbox), de qué incidencias
    // del grupo es y si se puede vincular → { escalation: { key, from, linked }, jira: detalle | null (no existe),
    // jiraError?, editable, missing: [notas del método que faltan para vincular], comments: si se comentará en Jira }
    async escalation({ user, accessToken: jwt }, id, key) {
      const { issues, claims } = await snapshot(jwt);
      const issue = issues.find((i) => i.id === id);
      if (!issue) throw fail('Esa incidencia ya no está en la foto.', 404);
      const { members } = await groupMembers(issue, issues);
      const escalation = groupEscalations(issue, members).find((e) => e.key === key);
      if (!escalation) throw fail(`${key} no es el escalado de ninguna incidencia de su grupo.`, 404);
      let jira = null, jiraError = '';
      try { jira = await jiraApi.detail(key); if (!jira) jiraError = `${key} no existe en Jira (o no se puede ver).`; } catch (e) { jiraError = e.message; }
      const notes = await platform.rpc(jwt, 'platform_issue_notes', { p_issue: id });
      const check = escalateCheck(withTeamNotes(issue, notes));
      const required = check.notes.filter((n) => LINK_NOTES.has(n.key));
      return {
        escalation, jira, final: isFinal(jira), ...(jiraError ? { jiraError } : {}),
        // su análisis, la nota obligatoria para vincular (si falta, no se vincula: se dice que falta)
        analysis: { note: check.analysis ? { text: check.analysis.text, at: check.analysis.at, who: check.analysis.who } : null },
        url: jiraUrl() ? `${jiraUrl().replace(/\/+$/, '')}/browse/${key}` : '',
        editable: deskOf(issues, user, claims).some((i) => i.id === id) && LINKABLE.has(issue.status),
        // las notas obligatorias para vincular, con la que tenga (para el aviso, como el de Escalar) y las que faltan
        required: required.map((n) => ({ key: n.key, label: n.label, note: n.note ? { at: n.note.at, who: n.note.who } : null })),
        missing: required.filter((n) => !n.note).map((n) => n.label),
        comments: jiraComments() && jiraApi.ready(),
      };
    },
    // Vincularla al escalado de su grupo (key), con las notas obligatorias para vincular (LINK_NOTES: su análisis): en Remedy, la clave en el número de proveedor, Pendiente de
    // proveedor y la nota [ACTUALIZAR ESCALADO]; en Jira, un comentario (solo si jiraComments()) →
    // { ok, key, vendor, jira: 'commented' | 'skipped', warning? }
    async linkEscalation(who, id, { key, level = '' } = {}) {
      const issue = await mine(who, id, 'vincular');
      if (!LINKABLE.has(issue.status)) throw fail('Solo se vincula una incidencia abierta que no esté resuelta.', 409);
      const missing = escalateCheck(issue).notes.filter((n) => LINK_NOTES.has(n.key) && !n.note).map((n) => n.label);
      if (missing.length) throw fail(`Para vincularla a un escalado faltan en Remedy: ${missing.join(', ')}.`, 409);
      const { issues } = source.load();
      const { members } = await groupMembers(issue, issues);
      const escalation = groupEscalations(issue, members).find((e) => e.key === key);
      if (!escalation) throw fail(`${key || 'Ese Jira'} no es el escalado de ninguna incidencia de su grupo.`, 409);
      if (escalation.linked) throw fail(`Ya está vinculada a ${key}.`, 409);
      const done = await linkTo(who, issue, { key, jira: true }, { note: linkNote(escalation, issue.vendorTicket), comment: jiraComment(issue, centerNames(issues).get(issue.center)) });
      return withBug(done, await categorizeAsBug(issue, level));
    },
    // «Reclamar respuesta» a quien la tiene parada: la nota interna de la reclamación (note, con a quién y qué: la
    // redacta la web) en Seguimiento y en Remedy y, si su número de proveedor lleva un Jira, la reclamación (message)
    // como comentario en ese Jira, si jiraComments() (de momento, con el Sandbox) → { id, remedy, jira: 'commented' |
    // 'skipped', key?, warning? }
    async chase(who, id, { note, message } = {}) {
      for (const v of [note, message]) if (typeof v !== 'string' || !v.trim() || v.length > MAX_TEXT) throw fail('Escribe qué le reclamas.');
      const issue = source.load().issues.find((i) => i.id === id);
      if (!issue) throw fail('Esa incidencia ya no está en la foto.', 404);
      if (issue.status !== 'PENDING') throw fail('Solo se reclama respuesta en una incidencia pendiente.', 409);
      const saved = await addNote(who, id, { body: note.trim(), visibility: 'internal', tag: null });
      const warnings = saved.warning ? [saved.warning] : [];
      const key = jiraKey(issue.vendorTicket)?.key;
      let jira = 'skipped';
      if (key && jiraComments() && jiraApi.ready()) {
        try { await jiraApi.comment(key, `Reclamación de soporte por ${issue.id}:\n\n${message.trim()}`); jira = 'commented'; } catch (e) { warnings.push(`Reclamación anotada, pero no se pudo comentar en ${key}: ${e.message}`); }
      }
      return { id: saved.id, remedy: saved.remedy, jira, ...(key ? { key } : {}), ...(warnings.length ? { warning: warnings.join(' ') } : {}) };
    },
    // Su escalado (el primer Jira de su número de proveedor), con su detalle de ahora → { key, jira: detalle | null,
    // jiraError?, url, diagnosis: el diagnóstico que se propone a partir de él }
    async issueJira({ accessToken: jwt }, id) {
      const { issues } = await snapshot(jwt);
      const issue = issues.find((i) => i.id === id);
      if (!issue) throw fail('Esa incidencia ya no está en la foto.', 404);
      const key = jiraKey(issue.vendorTicket)?.key;
      if (!key) throw fail('Esta incidencia no lleva un Jira en su número de proveedor.', 404);
      let detail = null, jiraError = '';
      try { detail = await jiraApi.detail(key); if (!detail) jiraError = `${key} no existe en Jira (o no se puede ver).`; } catch (e) { jiraError = e.message; }
      return { key, jira: detail, ...(jiraError ? { jiraError } : {}), url: jiraUrl() ? `${jiraUrl().replace(/\/+$/, '')}/browse/${key}` : '', diagnosis: diagnosisFromJira(detail, key), closing: closingComment(detail) };
    },
    // Establecer el diagnóstico (cuando el escalado ya ha respondido): la nota [DIAGNOSTICO] en Seguimiento y en
    // Remedy → { ok, warning? }
    async diagnose(who, id, { text } = {}) {
      if (typeof text !== 'string' || !text.trim() || text.length > MAX_TEXT) throw fail('Escribe el diagnóstico.');
      const issue = await mine(who, id, 'diagnosticar');
      if (!OPEN.has(issue.status)) throw fail('Esta incidencia ya está resuelta o cerrada.', 409);
      // el de un escalado: «Diagnóstico del escalado de <Jira>: …» (si se ha borrado el principio, se pone)
      const key = jiraKey(issue.vendorTicket)?.key;
      const saved = await addNote(who, id, { body: key ? withDiagnosisPrefix(key, text) : text.trim(), visibility: 'internal', tag: 'DIAGNOSTICO' });
      const warnings = saved.warning ? [saved.warning] : [];
      // con el diagnóstico, vuelve a trabajarse: de Pendiente a En curso, a nombre de quien la tiene
      let started = false;
      if (issue.status === 'PENDING') {
        try { started = await source.write(id, { Status: 'In Progress', ...(issue.assignee ? {} : { Assignee: who.user.name }) }); } catch (e) { warnings.push(`Diagnóstico anotado, pero no pasó a En curso en Remedy: ${e.message}`); }
      }
      return { ok: true, started, ...(warnings.length ? { warning: warnings.join(' ') } : {}) };
    },
    // Reabrir el escalado si la solución no convence: solo uno resuelto. En Remedy, la nota [ACTUALIZAR ESCALADO] con
    // el motivo; en Jira, con jiraComments() (de momento, el Sandbox), lo devuelve a un estado abierto
    // (reopenTransition) y lo comenta. Después, el vigía lo vuelve a mirar → { ok, key, jira: 'reopened' | 'skipped',
    // status?, warning? }
    async reopenEscalation(who, id, { reason } = {}) {
      if (typeof reason !== 'string' || !reason.trim() || reason.length > MAX_TEXT) throw fail('Escribe por qué no convence la solución.');
      const issue = await mine(who, id, 'reabrir el escalado de');
      const key = jiraKey(issue.vendorTicket)?.key;
      if (!key) throw fail('Esta incidencia no lleva un Jira en su número de proveedor.', 409);
      if (issue.status !== 'PENDING') throw fail('Solo se reabre el escalado de una incidencia pendiente.', 409);
      if (!jiraApi.ready()) throw fail('Para reabrirlo hay que mirarlo en Jira: configura Jira en ⚙️ Credenciales → Jira o enciende el Sandbox.', 409);
      const detail = await jiraApi.detail(key);
      if (!detail) throw fail(`${key} no existe en Jira (o no se puede ver).`, 409);
      if (!isFinal(detail)) throw fail(`${key} no está resuelto (${detail.status}): no hay nada que reabrir.`, 409);
      const warnings = [];
      let done = 'skipped', status = '';
      if (jiraComments()) {
        const t = reopenTransition(await jiraApi.transitions(key));
        if (!t) throw fail(`${key} no tiene ninguna transición para volver a abrirlo.`, 409);
        await jiraApi.transition(key, t.id);
        status = t.to.name;
        done = 'reopened';
        try { await jiraApi.comment(key, `Reabierto por soporte (${issue.id}): la solución no resuelve la incidencia.\n\n${reason.trim()}`); } catch (e) { warnings.push(`Reabierto, pero no se pudo comentar en ${key}: ${e.message}`); }
      }
      const saved = await addNote(who, id, { body: `Reabierto el escalado ${key}${status ? ` (pasa a ${status})` : ''}: ${reason.trim()}`, visibility: 'internal', tag: LINK_TAG });
      if (saved.warning) warnings.push(saved.warning);
      await jira.check();
      return { ok: true, key, jira: done, ...(status ? { status } : {}), ...(warnings.length ? { warning: warnings.join(' ') } : {}) };
    },
    // Una incidencia por su número, para ver su detalle desde una búsqueda: de la foto o, si no está (una
    // resuelta hace tiempo), de Remedy ahora → { issue } | null
    async detail({ accessToken: jwt }, id) {
      const { issues } = await snapshot(jwt);
      const issue = issues.find((i) => i.id === id) || (await source.incidents([id])).get(id);
      return issue ? { issue } : null;
    },
    // buscar issues por su número, sea de quien sea (atender la llamada de un centro, search.js)
    async search({ accessToken: jwt }, q) {
      const { issues, claims } = await snapshot(jwt);
      return searchIssues(issues, claims, q);
    },
    // una issue de la foto, por id (el chat de una issue)
    find: (id) => source.load().issues.find((i) => i.id === id) || null,
    // Abrir Resolver → { check: lo que hay en Remedy y lo que falta (resolve.js), draft: mi borrador | null }
    // (check.categorization: lo que falta de su categorización, que también es obligatoria para resolver)
    async startResolve(who, id) {
      const issue = await resolvable(who, id);
      return { check: { ...resolveDraft(issue), categorization: await categorizationGaps(issue) }, draft: quiet((d) => d.get(who.user.id, id), null) };
    },
    // Confirmar: se comprueba todo otra vez y, si cumple, el borrador deja de
    // hacer falta (si no se puede borrar, se queda: no impide resolver). Aún no
    // sale nada hacia Remedy (falta SIGLO) → { ok, sent: false }
    // Al resolver queda la nota [RESOLUCION] (solo la deja Resolver: notes.js) con la nota de cierre; el resto del
    // cierre (el estado y la nota al centro) aún no sale hacia Remedy (falta SIGLO) → { ok, sent: false, note, warning? }
    async resolve(who, id, body) {
      const issue = await resolvable(who, id);
      const fields = checkResolve(issue, cleanFields(body));
      const message = resolutionMessage(fields, body?.message);
      const gaps = await categorizationGaps(issue);
      if (gaps.length) throw fail('Para resolver falta la categorización: complétala en la pestaña Categorización.', 409);
      // en Remedy, Resuelta con «acción adicional innecesaria» y la nota de cierre como resolución (resolve.js); si
      // Remedy no lo acepta, no se resuelve (ni la nota)
      let resolved = false;
      try { resolved = await source.write(id, resolvedValues(fields.note)); } catch (e) {
        throw fail(`Remedy no la ha resuelto: ${e.message}`, e.status || 503);
      }
      const saved = await addNote(who, id, { body: fields.note.trim(), visibility: 'internal', tag: 'RESOLUCION' });
      // y el mensaje de resolución al centro, como nota pública (resolve.js resolutionMessage)
      const sent = await addNote(who, id, { body: message, visibility: 'public', tag: null });
      const warnings = [saved.warning, sent.warning].filter(Boolean);
      quiet((d) => d.drop(who.user.id, id));
      return { ok: true, sent: true, note: true, resolved, ...(warnings.length ? { warning: warnings.join(' ') } : {}) };
    },
    // el borrador de Resolver de quien lo escribe (drafts.js), en la BBDD local
    async saveDraft(who, id, body) {
      const fields = cleanFields(body);
      await resolvable(who, id);
      return { at: write((d) => d.setText(who.user.id, id, fields)) };
    },
    // una imagen más del borrador → { at, image: { n, name, type, size } }
    async saveDraftFile(who, id, body) {
      const file = cleanFile(body);
      await resolvable(who, id);
      const { at, n } = write((d) => {
        if ((d.get(who.user.id, id)?.images?.length ?? 0) >= MAX_IMAGES) throw fail(`Como mucho ${MAX_IMAGES} imágenes por resolución.`);
        return d.addImage(who.user.id, id, file);
      });
      return { at, image: { n, name: file.name, type: file.type, size: file.data.length } };
    },
    async dropDraftFile(who, id, n) {
      await resolvable(who, id);
      return { at: write((d) => d.dropImage(who.user.id, id, n)) };
    },
    // la imagen n, para verla al retomar el borrador → { name, type, data (base64) }
    async draftFile(who, id, n) {
      await resolvable(who, id);
      const f = quiet((d) => d.getImage(who.user.id, id, n), null);
      if (!f) throw fail('No existe.', 404);
      return { name: f.name, type: f.type, data: Buffer.from(f.data).toString('base64') };
    },
    // Buscar recurrencia por centro y por módulo ('' = todos; sin ninguno, los del método) y por palabras clave
    // → lo mismo que recurrence en get
    async recurrence({ user, accessToken: jwt }, id, query = {}) {
      const { issues, claims } = await snapshot(jwt);
      const issue = issues.find((i) => i.id === id);
      if (!issue) throw fail('Esa incidencia ya no está en la foto.', 404);
      return { ...recurrenceOf(issue, issues, searchFilters(issue, query)), editable: deskOf(issues, user, claims).some((i) => i.id === id) };
    },
    // «Sin recurrencia»: la nota [RECURRENCIA] que dice que no hay otras abiertas del mismo problema (por los
    // filtros del método). Solo en una sin relacionar → lo de addNote
    // (→ lo de addNote y next: lo que toca después, los antecedentes)
    async noRecurrence(who, id) {
      const issue = await mine(who, id, 'anotar la recurrencia de');
      if (issue.parent || issue.children?.length) throw fail('Ya está relacionada: su recurrencia es la de su grupo.', 409);
      const note = await addNote(who, id, { body: noRecurrenceNote(issue, centerNames(source.load().issues)), visibility: 'internal', tag: 'RECURRENCIA' });
      return { ...note, next: await nextAfterRecurrence(who, id) };
    },
    // Los antecedentes: buscar entre las resueltas y cerradas de Remedy del periodo (days: 7, 30 o 90), con los
    // mismos filtros que la recurrencia → { filters, method, days, periods, options, candidates, editable, group }.
    // group: los antecedentes que ya tiene su grupo en Remedy ahora ({ parent, found }), para registrarlos
    async background(who, id, { center, module, q, days } = {}) {
      const { issues, claims } = await snapshot(who.accessToken);
      const issue = issues.find((i) => i.id === id);
      if (!issue) throw fail('Esa incidencia ya no está en la foto.', 404);
      const period = periodOf(days);
      const pool = await source.resolved(period);
      if (!pool) throw fail(NO_REMEDY, 409);
      const names = centerNames([...issues, ...pool]);
      const { root, found } = await groupDone(id);
      return {
        ...backgroundOf(issue, pool, searchFilters(issue, { center, module, q }), period, names),
        editable: deskOf(issues, who.user, claims).some((i) => i.id === id),
        group: { parent: root || null, found: found.map(cardOf(issue, names)) },
      };
    },
    // el plan y relacionar los antecedentes elegidos, como en la recurrencia (en el grupo), con su nota [ANTECEDENTES]
    backgroundPlan: (who, id, body) => planOf(who, id, body, 'background'),
    relateBackground: (who, id, body = {}) => relateWith(who, id, body, 'background'),
    // Registrar los antecedentes que ya tiene su grupo: la nota [ANTECEDENTES] con ellos
    async registerBackground(who, id) {
      mustHaveRecurrence(await mine(who, id, 'anotar los antecedentes de'));
      const { root, found } = await groupDone(id);
      if (!found.length) throw fail('Su grupo no tiene incidencias resueltas ni cerradas: búscalos.', 409);
      return addNote(who, id, { body: groupBackgroundNote(root, found), visibility: 'internal', tag: 'ANTECEDENTES' });
    },
    // Sin antecedentes en el periodo buscado: la nota que lo dice
    async noBackground(who, id, { days } = {}) {
      const issue = await mine(who, id, 'anotar los antecedentes de');
      mustHaveRecurrence(issue);
      return addNote(who, id, { body: noBackgroundNote(issue, periodOf(days), centerNames(source.load().issues)), visibility: 'internal', tag: 'ANTECEDENTES' });
    },
    // El plan de relacionar esta issue con las elegidas (to: sus ids), con las relaciones que tienen ahora en
    // Remedy (recurrence.js: groupPlan), para que el técnico lo confirme. No escribe nada.
    // → { kind, parent, defaultParent, links, note, members: [en breve, con el nombre de su centro] }
    recurrencePlan: (who, id, body) => planOf(who, id, body, 'recurrence'),
    // Relacionar en Remedy lo confirmado (to y, en un grupo nuevo, la padre elegida: parent), con las relaciones
    // vueltas a mirar, y la nota [RECURRENCIA] → { ok, kind, parent, links, warning? }. Si Remedy rechaza una a
    // medias, se dice cuáles quedaron relacionadas.
    async relateRecurrence(who, id, body = {}) {
      const done = await relateWith(who, id, body, 'recurrence');
      return { ...done, next: await nextAfterRecurrence(who, id) };
    },
    // La pestaña Categorización → { title, titleMax, base, serviceType, editable, catalog }: el título y los
    // catálogos de Remedy para los desplegables, el operacional solo con las de su tipo de ticket
    // (categorization.js); editable, si es de mi mesa
    async categorization({ user, accessToken: jwt }, id) {
      const { issues, claims } = await snapshot(jwt);
      const issue = issues.find((i) => i.id === id);
      if (!issue) throw fail('Esa incidencia ya no está en la foto.', 404);
      const catalog = await source.catalogs();
      if (!catalog) throw fail('La categorización se elige del catálogo de Remedy: configúralo en ⚙️ Configuración → Conexiones → Remedy.', 409);
      const { base, title } = splitTitle(issue.summary);
      return { title, base, titleMax: titleMax(base), serviceType: issue.serviceType || '', editable: deskOf(issues, user, claims).some((i) => i.id === id),
        bug: bugLocked(issue), catalog: catalogFor(catalog, issue.serviceType, { bug: bugLocked(issue) }) };
    },
    // Guardar título y categorización en Remedy: se comprueba todo contra el catálogo → { ok }
    async saveCategorization(who, id, body) {
      const fields = cleanCategorization(body);
      const issue = await mine(who, id, 'categorizar');
      const catalog = await source.catalogs();
      if (!catalog) throw fail('La categorización se guarda en Remedy: configúralo en ⚙️ Configuración → Conexiones → Remedy.', 409);
      const problem = bugProblem(issue, fields.operational[0]);   // BUG DEL SISTEMA: solo la pone SIA al escalar a un N3
      if (problem) throw fail(problem);
      await source.write(id, categorizationValues(fields, catalogFor(catalog, issue.serviceType, { bug: bugLocked(issue) }), issue.summary));
      return { ok: true };
    },
    // Abrir Escalar → { check: las notas que pide y las que faltan (escalate.js), draft: mi borrador | null }
    async startEscalate(who, id) {
      return { check: escalateCheck(await escalable(who, id)), draft: quiet((d) => d.getEscalate(who.user.id, id), null) };
    },
    // Confirmar Escalar o Unir: se comprueba otra vez y se borra el borrador.
    // - Unir: se vincula al ticket elegido como en Relaciones (linkTo): en Remedy, el número de proveedor,
    //   Pendiente de proveedor, la nota [ACTUALIZAR ESCALADO] con el comentario y el aviso público al centro; con el Sandbox, el comentario
    //   también en el Jira → { ok, sent: true, key, vendor, jira, warning? }
    // - Escalar: el Jira aún no se crea (falta SIGLO), pero en Remedy quedan la nota [NUEVO ESCALADO] y el aviso
    //   público al centro, y pasa a
    //   Pendiente de proveedor (una Resuelta, por la causa raíz, sigue Resuelta) → { ok, sent: false, note, warning? }
    async escalate(who, id, body) {
      const fields = checkEscalate(await escalable(who, id), cleanEscalate(body));
      let done = { ok: true, sent: false };
      if (fields.mode !== 'link') {
        const issue = await escalable(who, id);
        const saved = await addNote(who, id, { body: newEscalationNote(fields), visibility: 'internal', tag: NEW_TAG });
        const warnings = saved.warning ? [saved.warning] : [];
        const notice = centerNotice(issue, { how: 'new', to: fields.target.trim() || (fields.dest === 'other' ? fields.destOther.trim() : '') });
        if (notice) { const sent = await addNote(who, id, { body: notice, visibility: 'public', tag: null }); if (sent.warning) warnings.push(sent.warning); }
        if (issue.status !== 'RESOLVED') {
          try { await source.write(id, { Status: 'Pending', Status_Reason: VENDOR_REASON }); } catch (e) { warnings.push(`Nota anotada, pero no pasó a Pendiente en Remedy: ${e.message}`); }
        }
        const background = await completeBackground(who, issue, fields.jiraFound);
        if (background.warning) warnings.push(background.warning);
        const bug = await categorizeAsBug(issue, fields.level);
        if (bug.warning) warnings.push(bug.warning);
        done = { ...done, note: true, notified: !!notice, background: background.how, ...(bug.categorized ? { categorized: true } : {}), ...(warnings.length ? { warning: warnings.join(' ') } : {}) };
      }
      if (fields.mode === 'link') {
        const issue = await escalable(who, id);
        const ticket = ticketOf(fields.linked === 'other' ? fields.linkedOther : fields.linked);
        if (!ticket) throw fail('El ticket al que unirla no es válido: PROYECTO-número o INC y 12 dígitos.');
        if (jiraKeys(issue.vendorTicket).includes(ticket.key) || String(issue.vendorTicket || '').toUpperCase().includes(ticket.key)) throw fail(`Ya está unida a ${ticket.key}.`, 409);
        const comment = fields.comment.trim();
        done = withBug({ ...(await linkTo(who, issue, ticket, { note: comment, comment })), sent: true }, await categorizeAsBug(issue, fields.level));
      }
      quiet((d) => d.dropEscalate(who.user.id, id));
      return done;
    },
    async saveEscalateDraft(who, id, body) {
      const fields = cleanEscalate(body);
      await escalable(who, id);
      return { at: write((d) => d.setEscalate(who.user.id, id, fields)) };
    },
    // el CSV de la consulta, tal cual, por trozos → { file, taken, issues }
    importCsv: (chunks, name) => source.importCsv(chunks, name),
  };
};
