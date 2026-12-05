import { toCode } from './texto.js';
import { PREVIOUS, DISCARDED, NONE } from './constantes-escalado.js';

export const escalationOf = (i, tickets, now) => {
  const known = tickets.filter((t) => t.created >= 0);
  const closed = !i.open && i.resolved >= 0, end = closed ? i.resolved : now;
  const mine = known.filter((t) => t.created >= i.reported && t.created <= end);
  const previous = known.some((t) => t.created < i.reported);
  const valid = mine.filter((t) => !DISCARDED.has(toCode(t.status)));
  const out = { ...NONE, thesc: mine.length ? Math.min(...mine.map((t) => t.created)) - i.reported : previous ? PREVIOUS : -1,
    misrouted: valid.length < mine.length || mine.some((t) => t.moves > 0), discarded: valid.length < mine.length, moved: mine.some((t) => t.moves > 0), routes: mine.filter((t) => t.hops?.length).map((t) => [t.hops[0][0], t.hops[t.hops.length - 1][1]]) };
  if (!i.escalated) return out;
  if (!valid.length) return { ...out, bad: !i.open && !previous };
  const final = valid.filter((t) => t.resolved >= 0).sort((a, b) => b.resolved - a.resolved)[0];
  const first = Math.min(...mine.map((t) => t.created));

  if (i.open && (!final || valid.some((t) => t.resolved < 0))) return { ...out, tesc: Math.max(now - first, 0) };

  if (!final) return { ...out, jiraOpen: !i.open, tesc: closed ? Math.max(i.resolved - first, 0) : -1 };
  out.tesc = Math.max((closed ? Math.min(final.resolved, i.resolved) : final.resolved) - first, 0);
  if (closed) {
    if (i.resolved >= final.resolved) out.tcr = i.resolved - final.resolved;
    else out.early = true;
  }
  if (i.open) out.tescr = Math.max(now - final.resolved, 0);
  return out;
};
