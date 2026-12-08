// /api/issues (vista Issues; la exige el bridge, que ya ha resuelto la sesión:
// `who` = { user, accessToken }).
//   GET  /              → { taken, free, next, maxDoing, canTake, desk, today, history, escalations }
//                         (free: lo que queda sin coger que puede llevar, de sus orígenes)
//                         (next: la que tocaría ahora; desk: mis issues, en breve;
//                          history: lo medido en SIA, 12 semanas)
//                         (escalations: { checkedAt, items }, los escalados del equipo con su Jira)
//   POST /escalations/check → { checkedAt }  (mirar los Jira ahora, sin esperar a la media hora)
//   GET  /:id           → { issue, recurrence, timeline }  (recurrence: la pestaña Recurrencia, recurrence.js)
//                         (timeline: su histórico en SIA, movimientos y notas por orden)
//   GET  /:id/timeline  → { timeline }
//   GET  /teammates     → { teammates: [{ id, name, groups }] }  (el equipo de Issues, sin mí; groups: sus proyectos)
//   GET  /search?q=     → { results }  (por su número de Remedy, sea de quien sea: atender la
//                         llamada de un centro; search.js)
//   POST /next          → { id }  (en el orden de la regla de la persona; null: no queda ninguna libre;
//                                409 con el tope de en curso)
//   POST /:id/transfer-team { team, note, release? } → { ok, team, left, warning? }  (a otro equipo: en Remedy y con su nota)
//   POST /:id/release { reason } → { ok, warning? }  (devolverla a la cola, con su justificación como nota interna)
//   POST /:id/take      → { ok }  (quedarse con una que tiene otra persona o nadie en SIA)
//   GET  /:id/recurrence?center=&module=&q= → la recurrencia con esos filtros ('' = todos; sin centro ni
//                         módulo, los del método) y esas palabras clave (recurrence.js)
//   GET  /:id/detail    → { issue }  (para ver su detalle desde una búsqueda: de la foto o de Remedy; si no, 404)
//   GET  /:id/background?center=&module=&q=&days= → los antecedentes que se pueden buscar: las resueltas y
//                         cerradas del periodo (days: 7, 30 o 90), con los filtros de la recurrencia (background.js)
//   POST /:id/background/plan { to, parent?, days } → el plan de relacionar los antecedentes, para confirmarlo
//   POST /:id/background { to, parent?, days } → lo confirmado, en Remedy, y la nota [ANTECEDENTES]
//   POST /:id/background/register → la nota [ANTECEDENTES] con los que ya tiene su grupo
//   POST /:id/background/none { days } → la nota [ANTECEDENTES] de que no los hay en el periodo
//                         (todos, después de la recurrencia: si no, 409)
//   POST /:id/recurrence/none → { id, remedy, warning? }  (la nota [RECURRENCIA] de que no hay recurrencia;
//                         solo en una sin relacionar, si no 409. A mano no se escribe: notes.js)
//   POST /:id/recurrence/plan { to: [ids] } → el plan de relacionarla con las elegidas, con sus relaciones en
//                         Remedy ahora (grupo nuevo o unirse; la padre), para confirmarlo; no escribe nada
//   POST /:id/recurrence { to: [ids], parent? } → { ok, kind, parent, links, warning? }  (lo confirmado: en
//                         Remedy, y la nota [RECURRENCIA]; si no se puede, 409)
//   GET  /:id/categorization → { title, base, titleMax, serviceType, editable, catalog }  (la pestaña
//                         Categorización: el título y los catálogos de Remedy, el operacional según
//                         el tipo de ticket, categorization.js)
//   PUT  /:id/categorization { title, product: [4], operational: [1] } → { ok }  (a Remedy; lo que
//                         falta por cubrir o no está en el catálogo, 400)
//   GET  /:id/resolve   → { check, draft }  (abrir Resolver: lo que hay en Remedy y lo
//                         que falta, resolve.js, y mi borrador, drafts.js, o null)
//   POST /:id/resolve   { note, what, how, prevent, lang } → { ok, sent: false }
//                         (lo comprueba todo otra vez y borra el borrador)
//   PUT  /:id/draft     { note, what, how, prevent, lang } → { at }
//   PUT  /:id/draft/file { name, type, data (base64) } → { at, image: { n, name, type, size } }
//                         (una imagen más; en el texto va como [imagenN])
//   GET  /:id/draft/file/:n → { name, type, data (base64) }
//   DELETE /:id/draft/file/:n → { at }
//   GET  /:id/escalation/:clave → el escalado de su grupo: el detalle del Jira y si se puede vincular (service.js)
//   POST /:id/escalation { key, level? } → vincularla a ese escalado (con su análisis hecho); level: el de su equipo (N3: bug del sistema): Remedy (y Jira con el Sandbox) → { ok, key, vendor, jira, warning? }
//   GET  /:id/jira → su escalado (el Jira de su número de proveedor) con su detalle y el diagnóstico propuesto
//   POST /:id/diagnosis { text } → la nota [DIAGNOSTICO]
//   POST /:id/escalation/reopen { reason } → reabrir su escalado resuelto (Remedy y, con el Sandbox, Jira)
//   POST /:id/chase { note, message } → reclamar respuesta: la nota y, con el Sandbox, el comentario en su Jira (service.js)
//   GET  /:id/escalate  → { check, draft }  (abrir Escalar: las notas que pide y las que
//                         faltan, escalate.js, y mi borrador, o null)
//   POST /:id/escalate  { mode, dest, …, step } → { ok, sent: false } (escalar) | { ok, sent: true, key, vendor, jira, warning? } (unir: escribe en Remedy)
//                         (lo comprueba otra vez y borra el borrador)
//   PUT  /:id/escalate/draft { mode, dest, …, step } → { at }
//   POST /:id/transfer  { to, comment } → { ok }  (a un compañero; el motivo, obligatorio, queda como nota)
//   POST /:id/notes     { body, visibility?, tag? } → { id, remedy, started?, warning? }  (una nota: privada, interna
//                       —la de serie— o pública, con una etiqueta del método opcional; notes.js)
//   PUT  /:id/notes/:nota { body } → { ok }  (editar la propia, hasta 24 h después; si no, 403)
//   POST /csv?name=<fichero>  cuerpo: el CSV de la consulta, tal cual → { meta }
//                         (la foto de Issues; se queda en este ordenador, source.js)
import { failed } from '../shared/http.js';
import { isCsvName } from '../shared/csv.js';
import { isUuid } from '../shared/ids.js';
import { noteInput } from './notes.js';

const ISSUE_ID = /^INC\d+$/;

export const issuesRoutes = (issues, { json, readBody }) => async (req, res, [id, action, part, sub], who, query) => {
  try {
    if (id === 'csv' && !action && req.method === 'POST') {
      const name = query.get('name') || '';
      if (!isCsvName(name)) { req.resume(); return json(res, 400, { error: 'Elige un fichero .csv.' }); }
      req.setEncoding('utf8');
      return json(res, 200, { meta: await issues.importCsv(req, name) });
    }
    if (!id && req.method === 'GET') return json(res, 200, await issues.desk(who));
    if (id === 'teammates' && !action && req.method === 'GET') return json(res, 200, { teammates: await issues.teammates(who) });
    if (id === 'escalations' && action === 'check' && req.method === 'POST') return json(res, 200, await issues.checkJira());
    if (id === 'search' && !action && req.method === 'GET') return json(res, 200, { results: await issues.search(who, query.get('q') || '') });
    if (id === 'next' && !action && req.method === 'POST') return json(res, 200, { id: await issues.next(who) });
    if (!ISSUE_ID.test(id || '')) return json(res, 404, { error: 'No existe.' });
    if (action === 'transfer-team' && req.method === 'POST') return json(res, 200, await issues.transferTeam(who, id, await readBody(req)));
    if (action === 'release' && req.method === 'POST') return json(res, 200, await issues.release(who, id, await readBody(req)));
    if (action === 'take' && req.method === 'POST') { await issues.take(who, id); return json(res, 200, { ok: true }); }
    if (action === 'recurrence' && !part && req.method === 'GET') return json(res, 200, await issues.recurrence(who, id, { center: query.get('center'), module: query.get('module'), q: query.get('q') }));
    if (action === 'detail' && !part && req.method === 'GET') {
      const got = await issues.detail(who, id);
      return got ? json(res, 200, got) : json(res, 404, { error: 'No existe.' });
    }
    if (action === 'background' && !part && req.method === 'GET') {
      return json(res, 200, await issues.background(who, id, { center: query.get('center'), module: query.get('module'), q: query.get('q'), days: query.get('days') }));
    }
    if (action === 'background' && part === 'plan' && req.method === 'POST') return json(res, 200, await issues.backgroundPlan(who, id, await readBody(req)));
    if (action === 'background' && !part && req.method === 'POST') return json(res, 200, await issues.relateBackground(who, id, await readBody(req)));
    if (action === 'background' && part === 'register' && req.method === 'POST') return json(res, 200, await issues.registerBackground(who, id));
    if (action === 'background' && part === 'none' && req.method === 'POST') return json(res, 200, await issues.noBackground(who, id, await readBody(req)));
    if (action === 'recurrence' && part === 'none' && req.method === 'POST') return json(res, 200, await issues.noRecurrence(who, id));
    if (action === 'recurrence' && part === 'plan' && req.method === 'POST') return json(res, 200, await issues.recurrencePlan(who, id, await readBody(req)));
    if (action === 'recurrence' && !part && req.method === 'POST') return json(res, 200, await issues.relateRecurrence(who, id, await readBody(req)));
    if (action === 'categorization' && !part) {
      if (req.method === 'GET') return json(res, 200, await issues.categorization(who, id));
      if (req.method === 'PUT') return json(res, 200, await issues.saveCategorization(who, id, await readBody(req)));
    }
    if (action === 'resolve' && !part) {
      if (req.method === 'GET') return json(res, 200, await issues.startResolve(who, id));
      if (req.method === 'POST') return json(res, 200, await issues.resolve(who, id, await readBody(req)));
    }
    if (action === 'draft' && !part) {
      if (req.method === 'PUT') return json(res, 200, await issues.saveDraft(who, id, await readBody(req)));
    }
    if (action === 'jira' && !part && req.method === 'GET') return json(res, 200, await issues.issueJira(who, id));
    if (action === 'diagnosis' && !part && req.method === 'POST') return json(res, 200, await issues.diagnose(who, id, await readBody(req)));
    if (action === 'escalation' && part === 'reopen' && req.method === 'POST') return json(res, 200, await issues.reopenEscalation(who, id, await readBody(req)));
    if (action === 'chase' && !part && req.method === 'POST') return json(res, 200, await issues.chase(who, id, await readBody(req)));
    if (action === 'escalation' && part && req.method === 'GET') return json(res, 200, await issues.escalation(who, id, decodeURIComponent(part)));
    if (action === 'escalation' && !part && req.method === 'POST') return json(res, 200, await issues.linkEscalation(who, id, await readBody(req)));
    if (action === 'escalate' && !part) {
      if (req.method === 'GET') return json(res, 200, await issues.startEscalate(who, id));
      if (req.method === 'POST') return json(res, 200, await issues.escalate(who, id, await readBody(req)));
    }
    if (action === 'escalate' && part === 'draft' && !sub && req.method === 'PUT') return json(res, 200, await issues.saveEscalateDraft(who, id, await readBody(req)));
    if (action === 'draft' && part === 'file') {
      if (!sub && req.method === 'PUT') return json(res, 200, await issues.saveDraftFile(who, id, await readBody(req)));
      const n = Number(sub);
      if (Number.isInteger(n) && n > 0) {
        if (req.method === 'GET') return json(res, 200, await issues.draftFile(who, id, n));
        if (req.method === 'DELETE') return json(res, 200, await issues.dropDraftFile(who, id, n));
      }
    }
    if (action === 'transfer' && req.method === 'POST') {
      const { to, comment } = await readBody(req);
      if (!isUuid(to)) return json(res, 400, { error: 'Elige a qué compañero traspasarla.' });
      if (typeof comment !== 'string' || !comment.trim()) return json(res, 400, { error: 'Escribe el motivo del traspaso.' });
      await issues.transfer(who, id, { to, comment: comment.trim() });
      return json(res, 200, { ok: true });
    }
    if (action === 'notes' && req.method === 'POST') {
      const note = noteInput(await readBody(req));
      if (note.error) return json(res, 400, { error: note.error });
      return json(res, 200, await issues.addNote(who, id, note));
    }
    if (action === 'notes' && part && req.method === 'PUT') {
      const noteId = Number(part);
      if (!Number.isInteger(noteId) || noteId <= 0) return json(res, 404, { error: 'Esa nota no existe.' });
      const { body } = await readBody(req);
      if (typeof body !== 'string' || !body.trim()) return json(res, 400, { error: 'Escribe la nota.' });
      const r = await issues.editNote(who, id, noteId, body.trim());
      return r.error ? json(res, 403, { error: r.error }) : json(res, 200, { ok: true });
    }
    if (action === 'timeline' && req.method === 'GET') return json(res, 200, { timeline: await issues.timeline(who, id) });
    if (!action && req.method === 'GET') {
      const got = await issues.get(who, id);
      return got ? json(res, 200, got) : json(res, 404, { error: 'Esa incidencia ya no está en la foto.' });
    }
    return json(res, 404, { error: 'no encontrado' });
  } catch (e) {
    return failed(json, res, e);
  }
};
