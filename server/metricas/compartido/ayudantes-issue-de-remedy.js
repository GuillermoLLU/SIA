import { entries } from '../../shared/remedy-entries.js';
import { jiraKey } from '../../shared/jira.js';
import { key, toCode } from './texto.js';
import { OPEN_STATES, DONE_STATES, CANCELLED, PENDING } from './constantes-estados.js';
import { FLAG, SCOPE, OPERATIONS, VENDOR_TYPES, VPREFIX, IGNORED_PREFIX, JIRA_ALL, ASSIGNED, IN_PROGRESS, PENDING_ST, RESOLVED, THIRD_PARTY, CLIENT_ACTION, NOTE_TAG, IA_NOTE_TAGS, FIRST_NOTE } from './constantes-issue-de-remedy.js';

export const scopeOf = (summary, serviceType, tags) => {
  if (tags.has('SISUINC')) return SCOPE.SISU;
  const s = summary || '';
  if ((s.includes('ECOM') || s.includes('Bloqueo DB2') || s.includes('RETURNS')) && !s.includes('RBS')) {
    return serviceType === 'USER_SERVICE_REQUEST' ? SCOPE.REQUEST : SCOPE.SGA;
  }
  return SCOPE.OUT;
};

export const operationOf = (tier2) => {
  const k = key(tier2);
  const hit = OPERATIONS.find(([prefix]) => k.startsWith(prefix));
  return hit ? hit[1] : k ? 'Otros' : 'Sin clasificar';
};

export const vendorOf = (text) => {
  let v = (text || '').trim();
  while (IGNORED_PREFIX.test(v)) v = v.replace(IGNORED_PREFIX, '');
  const prefix = VPREFIX.exec(v), jira = jiraKey(v);
  let type = prefix ? prefix[1].toUpperCase() : jira ? 'JIRA' : v ? 'OTRO' : '';
  if (type && !VENDOR_TYPES.has(type)) type = 'OTRO';
  return { type, project: jira?.project || '', key: jira?.key || '' };
};

export const jiraKeys = (vendor, worklog) => {
  const keys = new Set();
  for (const text of [vendor, ...entries(worklog).map((e) => e.text)]) for (const m of (text || '').matchAll(JIRA_ALL)) keys.add(m[0]);
  return [...keys];
};

export const statusHistory = (audit, { reported, modified, openNow, at }) => {
  const changes = [], reasonAt = new Map(), events = { resolved: [], vendor: [], client: [] };
  const steps = [];
  let thirdParty = false;
  for (const e of entries(audit)) {
    const arrow = e.text.indexOf(' → ');
    if (arrow < 0) continue;
    if (e.text.startsWith('Status: ')) changes.push({ at: e.at, who: e.who, from: toCode(e.text.slice(8, arrow)), to: toCode(e.text.slice(arrow + 3)) });
    else if (e.text.startsWith('Status_Reason: ')) {
      const r = toCode(e.text.slice(arrow + 3));
      if (r) reasonAt.set(e.at, r);
      if (r === THIRD_PARTY) { thirdParty = true; events.vendor.push(at(e.at)); steps.push([1, at(e.at), e.who]); }
      if (r === CLIENT_ACTION) { events.client.push(at(e.at)); steps.push([2, at(e.at), e.who]); }
    }
  }
  changes.sort((x, y) => (x.at < y.at ? -1 : x.at > y.at ? 1 : 0));
  for (const c of changes) if (c.to === RESOLVED && c.from !== RESOLVED) { events.resolved.push(at(c.at)); steps.push([0, at(c.at), c.who]); }
  const time = { queue: 0, work: 0, client: 0, vendor: 0, other: 0 };

  const spans = [];
  const out = { first: -1, start: -1, bounces: 0, pendings: 0, reopened: false, thirdParty, resolvedBy: [], events, steps, spans };
  let cur = null, since = reported, pending = 'other';
  const spend = (minutes) => {
    const kind = cur === ASSIGNED ? 'queue' : cur === IN_PROGRESS ? 'work' : cur === PENDING_ST ? pending : null;
    if (!kind) return;
    time[kind] += minutes;
    if (minutes > 0) spans.push([since, since + minutes, kind]);
  };
  for (const c of changes) {
    const t = at(c.at);
    if (out.start < 0 && c.to === IN_PROGRESS) out.start = Math.max(t - reported, 0);
    if (cur === null) { cur = c.to; since = t; continue; }
    if (c.from === c.to) continue;
    spend(Math.max(t - since, 0));
    if (out.first < 0) out.first = Math.max(t - reported, 0);
    if (c.from === IN_PROGRESS && c.to === ASSIGNED) out.bounces++;
    if (DONE_STATES.includes(c.from) && ![...DONE_STATES, CANCELLED].includes(c.to)) out.reopened = true;
    if (c.to === PENDING_ST) {
      out.pendings++;
      const r = reasonAt.get(c.at) || '';
      pending = PENDING.client.includes(r) ? 'client' : PENDING.vendor.includes(r) ? 'vendor' : 'other';
    }
    if (c.to === RESOLVED) out.resolvedBy.push(c.who);
    cur = c.to; since = t;
  }
  if (openNow && OPEN_STATES.includes(cur)) spend(Math.max(modified - since, 0));
  return { ...out, time };
};

export const noteFlags = (worklog) => {
  let flags = 0;
  for (const e of entries(worklog)) {
    if (e.who === 'logsup.ia') flags |= FLAG.IA;
    const m = NOTE_TAG.exec(e.text.slice(0, 40));
    if (!m) continue;
    const tag = key(m[1]);
    if (tag.startsWith('MAJOR') || tag === 'MI') flags |= FLAG.MAJOR;
    else if (tag.startsWith('CALL')) flags |= FLAG.CALL;
    else if (['ACT IA', 'INFORME IA', 'IA_REPROCESS'].includes(tag)) flags |= FLAG.IA;
    else if (['HITL_REVIEW_OK', 'HITL-REVIEW-OK'].includes(tag)) flags |= FLAG.HITL_OK;
    else if (['HITL_REVIEW_NOT_OK', 'HITL_IA_FAIL', 'IA_FAIL', 'IA_WRONG_DIAG'].includes(tag)) flags |= FLAG.IA_FAIL;
    else if (tag === 'RECURRENCIA') flags |= FLAG.RECURRENCE;
    else if (IA_NOTE_TAGS.includes(tag)) flags |= FLAG.IA_NOTE;
  }
  return flags;
};

export const tagFlags = (tags) => (tags.has('SISUINC') ? FLAG.SISU : 0) | (tags.has('PRIO') ? FLAG.PRIO : 0) | (tags.has('PETREQ') ? FLAG.PETREQ : 0)
  | (tags.has('AUTOTEC') ? FLAG.AUTO_NOTICE : 0) | (tags.has('RPROC') || tags.has('REPROC') ? FLAG.REPROCESS : 0)
  | ([...tags].some((t) => t.startsWith('IA_SOLVED')) ? FLAG.IA_SOLVED : 0) | (tags.has('IA_FAIL') || tags.has('HITL_IA_FAIL') ? FLAG.IA_FAIL_TAG : 0)
  | (tags.has('DB2_LOCK') ? FLAG.DB2_LOCK : 0);

export const firstAttention = (start, notes, reported) => {
  let t = start >= 0 ? start : Infinity;
  for (const [at, text] of notes) if (at >= reported && FIRST_NOTE.test(text || '')) t = Math.min(t, at - reported);
  return t === Infinity ? -1 : t;
};
