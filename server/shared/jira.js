// La primera clave de Jira (SGAEWMSAP-7037) de un texto libre, como el ticket
// de proveedor de Remedy («TEC: SGAEWMSAP-7037 …») → { project, key } | null.
const KEY = /\b([A-Z][A-Z0-9]{2,12})-(\d{1,7})\b/;

export const jiraKey = (text) => {
  const m = KEY.exec(text || '');
  return m ? { project: m[1], key: `${m[1]}-${m[2]}` } : null;
};

// Un estado de Jira descartado o cancelado («Descartado», «Cancelled»…), con o sin tildes: no es una resolución. Lo usan
// Métricas (el escalado) y el vigía de los escalados de Issues.
const DESCARTADOS = new Set(['DISCARDED', 'DESCARTADO', 'DESCARTADA', 'CANCELADO', 'CANCELADA', 'CANCELLED', 'CANCELED']);
export const descartado = (estado) => DESCARTADOS.has(String(estado ?? '').normalize('NFD').replace(/\p{Mn}/gu, '').trim().toUpperCase().replace(/[^A-Z0-9]+/g, '_'));

// Todas las claves de Jira de un texto, sin repetir («ITD: SISUPAC-9211; SISUARCH-1130»), sin las
// palabras que lo parecen y no lo son (UTF-8…)
const NOT_JIRA = /^(UTF|ISO|COVID|SHA|MD)-/;
export const jiraKeys = (text) => [...new Set([...String(text || '').matchAll(new RegExp(KEY.source, 'g'))].map((m) => `${m[1]}-${m[2]}`).filter((k) => !NOT_JIRA.test(k)))];
