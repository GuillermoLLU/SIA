import { readIssue, minutesSince, timeUntil } from './issue-de-remedy.js';
import { FLAG } from './constantes-issue-de-remedy.js';
import { PENDING_REASONS } from './constantes-motivo-de-pendiente.js';
import { PROBLEM_NAMES } from './constantes-problemas.js';
import { loginsOf, companyOf } from './empresas.js';
import { sessionsOf } from './sesiones.js';
import { THEME_NAMES } from './constantes-temas.js';
import { problemKey } from './temas.js';
import { PENDING, OPEN_STATES } from './constantes-estados.js';
import { escalationOf } from './escalado.js';
import { GRUPO, FORMATO, PROYECTO_CON_EQUIPOS } from './constantes.js';
import { ErrorDeDatos } from './error-de-datos.js';
import { COLS } from './constantes-informe.js';
import { own, dictionary, daysOf, slotsOf, centreNames, hoursOf, afterAttention } from './ayudantes-informe.js';

export const crearInforme = ({ start }) => {
  const base = Date.UTC(start, 0, 1), dow0 = new Date(base).getUTCDay(), inHours = hoursOf(dow0);
  const D = Object.fromEntries(['status', 'reason', 'prio', 'svc', 'person', 'centre', 'op', 'module', 'cat', 'vtype', 'vproj', 'vkey', 'vtext', 'vhops', 'resol', 'problem'].map((k) => [k, dictionary()]));
  const cols = Object.fromEntries(COLS.map((c) => [c, []]));
  const resolutions = [], resolutionCount = new Map(), resolvers = new Map();
  const stepsByRow = [], actionsBy = new Map(), notesByRow = [];
  const spellings = [];
  const centres = [];
  const jira = [], keys = new Set(), spans = [];
  let total = 0, snapshot = 0, first = Infinity, last = -1;

  const add = (r) => {
    total++;
    if (r.ASSIGNEDGROUP.trim() !== GRUPO) return false;
    const i = readIssue(r, base);
    if (i.reported < 0) return false;
    snapshot = Math.max(snapshot, i.reported, i.modified);
    if (i.flags & FLAG.AUTO_NOTICE) return false;
    first = Math.min(first, i.reported);
    last = Math.max(last, i.reported);
    if (i.resolvedBy.length) {
      const name = own(i.assignee), counts = resolvers.get(name) || new Map();
      for (const who of i.resolvedBy) counts.set(counts.has(who) ? who : own(who), (counts.get(who) || 0) + 1);
      resolvers.set(name, counts);
    }
    const resolution = own(i.resolution);
    resolutionCount.set(resolution, (resolutionCount.get(resolution) || 0) + 1);
    resolutions.push(resolution);
    centres.push([i.centre, i.area]);
    const de = D.problem.id(problemKey(i.problem));
    if (de) { const w = spellings[de] || (spellings[de] = new Map()); w.set(i.problem, (w.get(i.problem) || 0) + 1); }
    const row = {
      id: i.id, rep: i.reported, res: i.resolved, lm: i.modified, st: D.status.id(i.status), rs: D.reason.id(i.reason), pr: D.prio.id(i.priority),
      sv: D.svc.id(i.service), as: D.person.id(i.assignee), ce: 0 , op: D.op.id(i.operation), mo: D.module.id(i.module),
      k3: D.cat.id(i.category), sc: i.scope, fl: i.flags, vt: D.vtype.id(i.vendor.type), vp: D.vproj.id(i.vendor.project), vk: D.vkey.id(i.vendor.key), vn: D.vtext.id(i.vendorText),
      fr: i.first, ip: i.start, tA: i.time.queue, tI: i.time.work, ...inHours(i.spans), fa: i.attention, ...afterAttention(i.spans, i.attention >= 0 ? i.reported + i.attention : Infinity, dow0), tPc: i.time.client, tPv: i.time.vendor, tPo: i.time.other,
      nb: i.bounces, np: i.pendings, nC: i.clientPendings, pc: i.common, th: i.themes, su: own(i.title), de,
      eR: daysOf(i.events.resolved), eV: daysOf(i.events.vendor), eC: daysOf(i.events.client),
      sR: slotsOf(i.events.resolved), sV: slotsOf(i.events.vendor), sC: slotsOf(i.events.client),
    };
    for (const c of COLS) cols[c].push(row[c]);
    stepsByRow.push(i.steps);
    notesByRow.push(i.publicNotes);
    for (const [t, who] of i.actions) { const l = actionsBy.get(who); if (l) l.push(t); else actionsBy.set(who, [t]); }
    const open = OPEN_STATES.includes(i.status);
    jira.push({ keys: i.jira, open });
    spans.push(i.flags & FLAG.THIRD_PARTY ? i.spans : null);
    for (const k of i.jira) keys.add(k);
    return true;
  };

  const escalations = (tickets) => {
    const at = (s) => minutesSince(base, s), out = { the: [], tes: [], tcr: [], tsr: [], hQ: [], hI: [], hPc: [], hPo: [], vh: [] };
    jira.forEach(({ keys: ks, open }, n) => {
      const ts = ks.map((k) => tickets.get(k)).filter((t) => t?.found).map((t) => ({ created: at(t.created), resolved: at(t.resolved), status: t.status, moves: t.moves || 0, hops: t.hops ? JSON.parse(t.hops) : [] }));
      const e = escalationOf({ reported: cols.rep[n], resolved: cols.res[n], open, escalated: !!(cols.fl[n] & FLAG.THIRD_PARTY) }, ts, snapshot);
      out.vh.push(D.vhops.id(e.routes.map(([from, to]) => `${from} → ${to}`).join('; ')));
      out.the.push(e.thesc); out.tes.push(e.tesc); out.tcr.push(e.tcr); out.tsr.push(e.tescr);

      const h = e.thesc >= 0 && spans[n] ? timeUntil(spans[n], cols.rep[n], cols.rep[n] + e.thesc) : null;
      const wait = h ? h.vendor + h.other : -1;
      out.hI.push(h ? h.work : -1); out.hPc.push(h ? h.client : -1); out.hPo.push(wait);
      out.hQ.push(h ? Math.max(e.thesc - h.work - h.client - wait, h.queue) : -1);

      const team = D.vproj.values[cols.vp[n]] === PROYECTO_CON_EQUIPOS ? tickets.get(D.vkey.values[cols.vk[n]])?.team : '';
      if (team) cols.vp[n] = D.vproj.id(`${PROYECTO_CON_EQUIPOS} · ${team}`);
      cols.fl[n] |= (e.bad ? FLAG.BAD_ESCALATION : 0) | (e.jiraOpen ? FLAG.JIRA_OPEN : 0) | (e.early ? FLAG.CLOSED_BEFORE_JIRA : 0)
        | (e.misrouted ? FLAG.MISROUTED : 0) | (e.discarded ? FLAG.JIRA_DISCARDED : 0) | (e.moved ? FLAG.JIRA_MOVED : 0);
    });
    return out;
  };

  const build = ({ file, generated, tickets = new Map(), jira: jiraMeta = null }) => {
    if (!cols.id.length) throw new ErrorDeDatos(`No hay incidencias del grupo ${GRUPO} en los datos cargados.`);
    Object.assign(cols, escalations(tickets));
    cols.ce = centreNames(centres).map((name) => D.centre.id(name));
    cols.rz = resolutions.map((z) => (z && resolutionCount.get(z) >= 4 ? D.resol.id(z) : 0));
    const logins = new Map(), byLogin = loginsOf(resolvers);
    for (const [login, name] of byLogin) logins.set(name, [...(logins.get(name) || []), login]);
    const people = D.person.values, ids = new Map(people.map((name, n) => [name, n]));

    const personOf = (who) => ids.get(byLogin.get(who) || who) || 0;

    const lastOurs = notesByRow.map((notes) => notes.filter(([, who]) => personOf(who)).reduce((a, b) => (!a || b[0] >= a[0] ? b : a), null));
    cols.pn = lastOurs.map((n) => (n ? n[0] : -1));
    cols.pm = lastOurs.map((n) => (n ? n[2] : 0));
    cols.sp = stepsByRow.map((steps) => steps.filter(([, t]) => t >= 0).map(([kind, t, who]) => [kind, t, personOf(who)]).filter(([, , p]) => p));
    const actionsOf = people.map(() => []);
    for (const [who, times] of actionsBy) { const p = personOf(who); if (p) actionsOf[p].push(...times); }
    const dict = Object.fromEntries(Object.entries(D).map(([k, d]) => [k, d.values]));
    dict.problem = dict.problem.map((k, n) => (n ? [...spellings[n]].reduce((a, b) => (b[1] > a[1] ? b : a))[0] : ''));
    return {
      meta: { format: FORMATO, file, start, group: GRUPO, rows: cols.id.length, total, snapshot, first, last, generated, jira: jiraMeta },
      dict,
      themes: THEME_NAMES,
      reasons: PENDING,
      pendingReasons: PENDING_REASONS,
      problems: PROBLEM_NAMES,
      company: people.map((name) => companyOf(name, logins.get(name) || [])),
      sessions: actionsOf.map(sessionsOf),
      cols,
    };
  };

  return { add, build, jiraKeys: () => [...keys] };
};
