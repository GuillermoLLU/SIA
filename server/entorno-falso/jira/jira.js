// El Jira falso (dominio, sin E/S): los tickets copiados del Jira real (copy.js) y lo que se haga
// desde SIA, como la API REST v2 de Jira Server.
// data: { issues: [{ id, key, fields, changelog: { histories } }], aliases: { claveVieja: claveNueva },
//         names: { campo: nombre } }
// Se lee el ticket con los campos pedidos (y su historial con expand=changelog), se busca con JQL
// (jql.js), se comenta, se cambia de estado con sus transiciones, se editan el resumen, la
// descripción y las etiquetas, y se crean tickets nuevos. Quien escribe necesita permiso de escritura.
// Las fechas, como las da Jira: «2026-12-07T10:15:30.000+0100».
import { parseJql } from './jql.js';

const fail = (status, message, errors = {}) => Object.assign(new Error(message || 'error'), {
  status, body: { errorMessages: message ? [message] : [], errors },
});
export const jiraError = fail;

const pad = (n, w = 2) => String(Math.abs(n)).padStart(w, '0');
export const jiraDate = (d = new Date()) => {
  const off = -d.getTimezoneOffset();
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}:${pad(d.getSeconds())}.${pad(d.getMilliseconds(), 3)}${off < 0 ? '-' : '+'}${pad(Math.trunc(off / 60))}${pad(off % 60)}`;
};
const ms = (s) => new Date(String(s || '').replace(/([+-]\d\d)(\d\d)$/, '$1:$2')).getTime() || 0;

const EDITABLE = ['summary', 'description', 'labels'];
const DONE = 'done';
// La categoría de un estado por su nombre, cuando no la trae: terminado, en curso o por hacer
const FINAL = /resol|resuel|cerrad|closed|done|hecho|accept|aceptad|discard|descart|cancel|finaliz|rechaz|reject/i;
const WORKING = /curso|progress|review|revisi|verif|test|prueba|desarroll/i;
export const categoryOf = (name) => (FINAL.test(name || '') ? DONE : WORKING.test(name || '') ? 'indeterminate' : 'new');

// fields=a,b (o *all, *navigable; -x quita x) → qué campos de un ticket salen
const pick = (fields, wanted) => {
  const list = String(wanted ?? '*all').split(',').map((f) => f.trim()).filter(Boolean);
  const all = list.some((f) => f === '*all' || f === '*navigable');
  const minus = new Set(list.filter((f) => f.startsWith('-')).map((f) => f.slice(1)));
  const keys = all ? Object.keys(fields) : list.filter((f) => !f.startsWith('*') && !f.startsWith('-'));
  return Object.fromEntries(keys.filter((k) => !minus.has(k)).map((k) => [k, fields[k] ?? null]));
};

export const createJira = (data, { now = () => new Date() } = {}) => {
  data.issues ??= [];
  data.aliases ??= {};
  data.names ??= {};
  const byKey = () => new Map(data.issues.map((i) => [i.key, i]));
  const find = (key) => {
    const map = byKey();
    const k = String(key || '').toUpperCase();
    const issue = map.get(k) || map.get(data.aliases[k]) || data.issues.find((i) => i.id === String(key));
    if (!issue) throw fail(404, 'Issue Does Not Exist');
    return issue;
  };
  const canRead = (user) => { if (!user || user.access === 'none') throw fail(403, 'You do not have the permission to see the specified issue.'); };
  const canWrite = (user) => { canRead(user); if (user.access !== 'write') throw fail(403, 'You do not have permission to edit issues in this project.'); };
  const person = (user) => ({ name: user.name, key: user.name, displayName: user.displayName || user.name, active: true });

  // los estados que hay en los tickets (los de sus historiales también): las transiciones van a cualquiera.
  // Se recuerdan (data.statuses), con su categoría, aunque ya no los tenga ningún ticket.
  const statuses = () => {
    const seen = new Map((data.statuses || []).map((s) => [s.name, s]));
    for (const i of data.issues) {
      if (i.fields.status?.name && (i.fields.status.statusCategory || !seen.has(i.fields.status.name))) seen.set(i.fields.status.name, i.fields.status);
      for (const h of i.changelog?.histories || []) for (const it of h.items || []) {
        if (it.field === 'status') for (const [id, name] of [[it.from, it.fromString], [it.to, it.toString]]) if (name && !seen.has(name)) seen.set(name, { id: id ?? null, name });
      }
    }
    // un estado que solo sale en los historiales llega sin categoría: se deduce por su nombre (si no, al pasar a
    // «Resolved» no se resolvería)
    data.statuses = [...seen.values()].map((s) => (s.statusCategory ? s : { ...s, statusCategory: { key: categoryOf(s.name) } })).sort((a, b) => a.name.localeCompare(b.name));
    return data.statuses;
  };
  const history = (issue, user, items) => {
    issue.changelog ??= { histories: [] };
    issue.changelog.histories.push({ id: String(Date.now()) + issue.changelog.histories.length, author: person(user), created: jiraDate(now()), items });
    issue.fields.updated = jiraDate(now());
  };
  const view = (issue, { fields, expand = '' } = {}) => ({
    id: issue.id, key: issue.key,
    fields: pick(issue.fields, fields),
    ...(String(expand).split(',').includes('changelog') ? { changelog: { startAt: 0, maxResults: issue.changelog?.histories.length || 0, total: issue.changelog?.histories.length || 0, histories: issue.changelog?.histories || [] } } : {}),
    ...(String(expand).split(',').includes('names') ? { names: data.names } : {}),
  });

  // una condición de JQL sobre un ticket
  const valueFor = (issue, field) => {
    const f = issue.fields;
    if (field === 'key') return [issue.key, ...Object.entries(data.aliases).filter(([, to]) => to === issue.key).map(([from]) => from)];
    if (field === 'project') return [f.project?.key, f.project?.name];
    if (field === 'status') return [f.status?.name];
    if (field === 'assignee') return [f.assignee?.name, f.assignee?.displayName];
    if (field === 'priority') return [f.priority?.name];
    if (field === 'issuetype') return [f.issuetype?.name];
    return [];
  };
  const matches = (issue, { field, op, values }) => {
    if (op === '~') {
      const text = field === 'text' ? `${issue.fields.summary || ''} ${issue.fields.description || ''}` : String(issue.fields[field] || '');
      return values.every((v) => text.toLowerCase().includes(String(v).toLowerCase().replace(/\*/g, '')));
    }
    const have = valueFor(issue, field).filter(Boolean).map((v) => String(v).toLowerCase());
    const hit = values.some((v) => have.includes(String(v).toLowerCase()));
    return op === '=' || op === 'in' ? hit : !hit;
  };

  statuses();   // el catálogo, con sus categorías, antes de cualquier cambio
  // los que pasaron a un estado sin categoría antes de deducirla (p. ej. a «Resolved»): con la suya y, si es terminado,
  // con su resolución y la fecha en que pasaron a él
  for (const i of data.issues) {
    const st = i.fields.status;
    if (!st?.name || st.statusCategory) continue;
    i.fields.status = data.statuses.find((s) => s.name === st.name) || { ...st, statusCategory: { key: categoryOf(st.name) } };
    if (i.fields.status.statusCategory.key === DONE && !i.fields.resolutiondate) {
      const moved = [...(i.changelog?.histories || [])].reverse().find((h) => h.items?.some((it) => it.field === 'status' && it.toString === st.name));
      i.fields.resolution ??= { name: 'Done' };
      i.fields.resolutiondate = moved?.created || i.fields.updated || jiraDate(now());
    }
  }

  return {
    get(user, key, opts) {
      canRead(user);
      return view(find(key), opts);
    },

    // jql, con startAt y maxResults (por defecto 50, como Jira). validate: 'warn' (o false) no falla
    // por una clave que no existe: la avisa en warningMessages.
    search(user, { jql = '', fields, expand, startAt = 0, maxResults = 50, validate = 'strict' } = {}) {
      canRead(user);
      let q;
      try { q = parseJql(jql); } catch (e) { throw fail(400, e.message); }
      const known = new Set([...data.issues.map((i) => i.key), ...Object.keys(data.aliases)]);
      const unknown = q.where.filter((c) => c.field === 'key' && (c.op === '=' || c.op === 'in')).flatMap((c) => c.values).filter((v) => !known.has(String(v).toUpperCase()));
      const warn = unknown.map((k) => `An issue with key '${k}' does not exist for field 'key'.`);
      if (warn.length && validate === 'strict') throw fail(400, warn[0]);
      let found = data.issues.filter((i) => q.where.every((c) => matches(i, c)));
      const order = q.order.length ? q.order : [{ field: 'key', desc: true }];
      const sortValue = (i, field) => (field === 'created' || field === 'updated' ? ms(i.fields[field]) : field === 'key' ? Number(i.key.split('-')[1]) : String(valueFor(i, field)[0] ?? ''));
      found = [...found].sort((a, b) => {
        for (const { field, desc } of order) {
          const [x, y] = [sortValue(a, field), sortValue(b, field)];
          if (x !== y) return (x < y ? -1 : 1) * (desc ? -1 : 1);
        }
        return 0;
      });
      const max = Math.min(Math.max(0, Number(maxResults) || 0), 1000);
      const from = Math.max(0, Number(startAt) || 0);
      return {
        startAt: from, maxResults: max, total: found.length,
        issues: found.slice(from, from + max).map((i) => view(i, { fields: fields ?? '*navigable', expand })),
        ...(warn.length ? { warningMessages: warn } : {}),
      };
    },

    comments(user, key) {
      canRead(user);
      const c = find(key).fields.comment?.comments || [];
      return { startAt: 0, maxResults: c.length, total: c.length, comments: c };
    },
    addComment(user, key, body) {
      canWrite(user);
      if (typeof body !== 'string' || !body.trim()) throw fail(400, null, { comment: 'Comment body can not be empty!' });
      const issue = find(key);
      const at = jiraDate(now());
      issue.fields.comment ??= { comments: [], maxResults: 0, total: 0, startAt: 0 };
      const list = issue.fields.comment.comments;
      const comment = { id: String(Date.now()) + list.length, author: person(user), updateAuthor: person(user), body, created: at, updated: at };
      list.push(comment);
      issue.fields.comment.total = issue.fields.comment.maxResults = list.length;
      issue.fields.updated = at;
      return comment;
    },

    // a qué estados puede pasar: a todos los que se conocen, salvo el suyo
    transitions(user, key) {
      canRead(user);
      const issue = find(key);
      return { transitions: statuses().filter((s) => s.name !== issue.fields.status?.name).map((s) => ({ id: `t-${s.name}`, name: s.name, to: s })) };
    },
    transition(user, key, id) {
      canWrite(user);
      const issue = find(key);
      const to = statuses().find((s) => `t-${s.name}` === id || s.id === id || s.name === id);
      if (!to || to.name === issue.fields.status?.name) throw fail(400, null, { transition: `Transition id '${id}' is not valid for this issue.` });
      const from = issue.fields.status;
      issue.fields.status = to;
      const items = [{ field: 'status', fieldtype: 'jira', from: from?.id ?? null, fromString: from?.name ?? null, to: to.id ?? null, toString: to.name }];
      // a un estado terminado: con resolución y su fecha; si sale de él, sin ellas
      const done = to.statusCategory?.key === DONE;
      if (done && !issue.fields.resolution) {
        issue.fields.resolution = { name: 'Done' };
        issue.fields.resolutiondate = jiraDate(now());
        items.push({ field: 'resolution', fieldtype: 'jira', from: null, fromString: null, to: null, toString: 'Done' });
      } else if (!done && to.statusCategory && issue.fields.resolution) {
        items.push({ field: 'resolution', fieldtype: 'jira', from: null, fromString: issue.fields.resolution.name, to: null, toString: null });
        issue.fields.resolution = null;
        issue.fields.resolutiondate = null;
      }
      history(issue, user, items);
    },

    update(user, key, fields = {}) {
      canWrite(user);
      const issue = find(key);
      const wrong = Object.keys(fields).filter((f) => !EDITABLE.includes(f));
      if (wrong.length) throw fail(400, null, Object.fromEntries(wrong.map((f) => [f, `Field '${f}' cannot be set. It is not on the appropriate screen, or unknown.`])));
      if ('summary' in fields && !String(fields.summary || '').trim()) throw fail(400, null, { summary: 'You must specify a summary of the issue.' });
      if ('labels' in fields && !(Array.isArray(fields.labels) && fields.labels.every((l) => typeof l === 'string' && !/\s/.test(l)))) throw fail(400, null, { labels: 'Labels are a list of words without spaces.' });
      const items = [];
      for (const [f, v] of Object.entries(fields)) {
        const before = issue.fields[f];
        const str = (x) => (Array.isArray(x) ? x.join(' ') : x ?? null);
        if (str(before) === str(v)) continue;
        items.push({ field: f, fieldtype: 'jira', from: null, fromString: str(before), to: null, toString: str(v) });
        issue.fields[f] = v;
      }
      if (items.length) history(issue, user, items);
    },

    // un ticket nuevo en un proyecto que ya tenga tickets, con el primer estado de ese proyecto
    create(user, fields = {}) {
      canWrite(user);
      const errors = {};
      const project = String(fields.project?.key || '').toUpperCase();
      const mates = data.issues.filter((i) => i.fields.project?.key === project);
      if (!project) errors.project = 'project is required';
      else if (!mates.length) errors.project = 'valid project is required';
      if (!String(fields.summary || '').trim()) errors.summary = 'You must specify a summary of the issue.';
      if (!fields.issuetype?.name && !fields.issuetype?.id) errors.issuetype = 'issue type is required';
      if (Object.keys(errors).length) throw fail(400, null, errors);
      const first = (i) => i.changelog?.histories?.flatMap((h) => h.items || []).find((it) => it.field === 'status');
      const start = mates.map(first).find(Boolean);
      const status = start ? (statuses().find((s) => s.name === start.fromString) || { id: start.from, name: start.fromString }) : statuses().find((s) => s.statusCategory?.key === 'new') || { name: 'Open' };
      const n = Math.max(0, ...data.issues.map((i) => (i.key.startsWith(`${project}-`) ? Number(i.key.split('-')[1]) : 0))) + 1;
      const key = `${project}-${n}`;
      const id = String(Math.max(0, ...data.issues.map((i) => Number(i.id) || 0)) + 1);
      const at = jiraDate(now());
      const kind = mates.map((i) => i.fields.issuetype).find((t) => t?.name === fields.issuetype.name || t?.id === fields.issuetype.id) || fields.issuetype;
      data.issues.push({
        id, key,
        fields: {
          summary: fields.summary.trim(), description: fields.description ?? null, labels: fields.labels || [],
          project: mates[0].fields.project, issuetype: kind, status, priority: fields.priority || null,
          reporter: person(user), creator: person(user), assignee: null,
          created: at, updated: at, resolution: null, resolutiondate: null,
          comment: { comments: [], maxResults: 0, total: 0, startAt: 0 },
        },
        changelog: { histories: [] },
      });
      return { id, key };
    },
  };
};
