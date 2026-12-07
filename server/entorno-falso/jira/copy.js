// La copia del Jira real para el Jira falso: los tickets que salen en el número de proveedor de las
// incidencias del Remedy falso («ITD: SISUPAC-9211; SISUARCH-1130», todas las claves), con su
// contenido de ahora (resumen, descripción, estado, comentarios, historial…), pedidos con el token de
// ⚙️ Credenciales → Jira. Solo se guarda en este ordenador (~/.sia/entorno-falso/jira), nunca en el
// repositorio. Un ticket movido de proyecto se guarda con su clave nueva y la pedida queda como alias.
//
// keysOf(textos) → claves sin repetir · cleanIssue(x) → el ticket sin lo que no hace falta (enlaces
// e imágenes del Jira real, correos) · copyJira({ keys, baseUrl, token, fetch }) → { data, missing }
const KEY = /\b([A-Z][A-Z0-9]{2,12})-(\d{1,7})\b/g;
// las palabras que parecen clave y no lo son (los números de Remedy no casan: no llevan guion)
const NOT_JIRA = /^(UTF|ISO|COVID|SHA|MD)-/;

export const FIELDS = ['summary', 'description', 'status', 'priority', 'issuetype', 'project', 'created', 'updated', 'resolutiondate', 'resolution',
  'reporter', 'creator', 'assignee', 'labels', 'components', 'comment', 'issuelinks', 'duedate', 'customfield_18260'];
const ALONE = 8;

export const keysOf = (texts) => [...new Set(texts.flatMap((t) => [...String(t || '').matchAll(KEY)].map((m) => m[0])).filter((k) => !NOT_JIRA.test(k)))];

// fuera: los enlaces al Jira real (self, avatarUrls, iconUrl) y los datos de las personas que no se usan
const DROP = new Set(['self', 'avatarUrls', 'iconUrl', 'emailAddress', 'timeZone', 'accountId']);
const clean = (v) => {
  if (Array.isArray(v)) return v.map(clean);
  if (!v || typeof v !== 'object') return v;
  return Object.fromEntries(Object.entries(v).filter(([k]) => !DROP.has(k)).map(([k, x]) => [k, clean(x)]));
};
export const cleanIssue = (x) => ({ id: String(x.id), key: x.key, fields: clean(x.fields || {}), changelog: { histories: clean(x.changelog?.histories || []) } });

export const copyJira = async ({ keys, baseUrl, token, fetch = globalThis.fetch, onProgress = () => {} }) => {
  const base = String(baseUrl || '').replace(/\/+$/, '');
  const issues = new Map(), aliases = {}, names = {}, missing = [];
  const one = async (key) => {
    const res = await fetch(`${base}/rest/api/2/issue/${encodeURIComponent(key)}?fields=${FIELDS.join(',')}&expand=changelog,names`, { headers: { Authorization: `Bearer ${token}`, Accept: 'application/json' } });
    if (res.status === 401 || res.status === 403) throw Object.assign(new Error('Jira ha rechazado el token: revísalo en ⚙️ Credenciales → Jira.'), { stop: true });
    if (!res.ok) { missing.push(key); return; }
    const x = await res.json();
    for (const f of FIELDS) if (x.names?.[f]) names[f] = x.names[f];
    if (x.key !== key) aliases[key] = x.key;
    issues.set(x.key, cleanIssue(x));
  };
  let done = 0;
  for (let n = 0; n < keys.length; n += ALONE) {
    await Promise.all(keys.slice(n, n + ALONE).map(one));
    onProgress(done += Math.min(ALONE, keys.length - n), keys.length);
  }
  return { data: { copiedAt: new Date().toISOString(), from: base, issues: [...issues.values()], aliases, names }, missing };
};
