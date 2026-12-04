import { entries } from '../../shared/remedy-entries.js';
import { key, norm } from './texto.js';
import { OPEN_STATES } from './constantes-estados.js';
import { isPublicNote, reasonOf } from './motivo-de-pendiente.js';
import { commonProblem } from './problemas.js';
import { readTitle } from './temas.js';
import { FLAG, STAMP } from './constantes-issue-de-remedy.js';
import { scopeOf, operationOf, vendorOf, jiraKeys, statusHistory, noteFlags, tagFlags, firstAttention } from './ayudantes-issue-de-remedy.js';

export const minutesSince = (base, s) => {
  const m = STAMP.exec(s || '');
  return m ? Math.floor((Date.UTC(+m[1], m[2] - 1, +m[3], +m[4], +m[5], +m[6]) - base) / 60000) : -1;
};

export const timeUntil = (spans, from, to) => {
  const out = { queue: 0, work: 0, client: 0, vendor: 0, other: 0 };
  for (const [a, b, kind] of spans) { out[kind] += Math.max(Math.min(b, to) - Math.max(a, from), 0); }
  return out;
};

export const readIssue = (r, base) => {
  const at = (s) => minutesSince(base, s);
  const reported = at(r.REPORTEDDATE), modified = at(r.LASTMODIFIEDDATE);
  const tags = new Set(r.TAGS.split(/[;,:]/).map((t) => t.trim()).filter(Boolean).map((t) => t.split('=')[0]));
  const openNow = OPEN_STATES.includes(r.STATUS);
  const h = statusHistory(r.AUDIT_DETAIL, { reported, modified, openNow, at });
  const flags = tagFlags(tags) | noteFlags(r.WORKLOG_DETAIL) | (h.reopened ? FLAG.REOPENED : 0) | (r.RESOLUTION.trim() ? 0 : FLAG.NO_RESOLUTION)
    | (h.thirdParty ? FLAG.THIRD_PARTY : 0);
  return {
    id: Number(r.INCIDENTNUMBER.slice(3)),
    reported, resolved: at(r.LASTRESOLUTIONDATE), modified,
    status: r.STATUS, reason: r.STATUSREASON, priority: r.PRIORITY, service: r.SERVICETYPE,
    assignee: r.ASSIGNEE.trim(),
    centre: r.PRODUCTCATEGORIZATIONTIER1.trim().replace(/^AYS\s+/, ''),
    area: r.PRODUCTCATEGORIZATIONTIER2.trim(),
    operation: operationOf(r.PRODUCTCATEGORIZATIONTIER2),
    module: key(r.PRODUCTCATEGORIZATIONTIER3),
    category: key(r.CATEGORIZATIONTIER3),
    scope: scopeOf(r.SUMMARY, r.SERVICETYPE, tags),
    flags,
    vendor: vendorOf(r.VENDORTICKETNUMBER), vendorText: r.VENDORTICKETNUMBER.trim(),
    jira: jiraKeys(r.VENDORTICKETNUMBER, r.WORKLOG_DETAIL),
    first: h.first, start: h.start, time: h.time, bounces: h.bounces, pendings: h.pendings,
    attention: firstAttention(h.start, entries(r.WORKLOG_DETAIL).map((e) => [at(e.at), e.text]), reported),

    clientPendings: h.events.client.length,

    common: commonProblem(r.SUMMARY, r.NOTES),
    publicNotes: entries(r.WORKLOG_DETAIL).filter((e) => isPublicNote(e.who, e.text)).map((e) => [at(e.at), e.who, reasonOf(e.text)]).filter(([t]) => t >= 0),
    resolvedBy: h.resolvedBy, events: h.events, steps: h.steps, spans: h.spans,

    actions: [...entries(r.AUDIT_DETAIL), ...entries(r.WORKLOG_DETAIL)].map((e) => [at(e.at), e.who]).filter(([t]) => t >= 0),
    ...readTitle(r.SUMMARY),

    resolution: [...norm(r.RESOLUTION).replace(/\d+/g, '#')].slice(0, 90).join(''),
    title: r.SUMMARY.trim(),
  };
};
