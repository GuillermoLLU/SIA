// Las rutas del Jira falso, las de la API REST v2 de Jira Server, con el token personal
// («Authorization: Bearer <token>», el de ⚙️ Credenciales → Jira en SIA):
//   GET  /rest/api/2/myself · /rest/api/2/serverInfo
//   GET  /rest/api/2/issue/{clave}            ?fields=a,b&expand=changelog,names
//   PUT  /rest/api/2/issue/{clave}            { fields: { summary, description, labels } } → 204
//   POST /rest/api/2/issue                    { fields: { project: { key }, summary, issuetype: { name }, … } } → 201
//   GET  /rest/api/2/search                   ?jql=&fields=&expand=&startAt=&maxResults=&validateQuery=
//   POST /rest/api/2/search                   { jql, fields: [], expand: [], startAt, maxResults, validateQuery }
//   GET|POST /rest/api/2/issue/{clave}/comment            { body } → 201
//   GET|POST /rest/api/2/issue/{clave}/transitions        { transition: { id } } → 204
//   GET  /browse/{clave}  la página del ticket (para los enlaces de SIA), con su comentario de cierre si está
//        terminado (el último del equipo), donde, para probar, se simula al equipo:
//   POST /browse/{clave}/transition (to) cambiar el estado · POST /browse/{clave}/comment (body) comentar
//   GET  /  la lista
// Los rechazos, como en Jira: su estado y { errorMessages, errors }.
// tokens: { token: { name, displayName, access: write | read | none } }. save(): tras cada escritura.
import { jiraError } from './jira.js';

const BODY_MAX = 1_000_000;
const ISSUE = /^\/rest\/api\/2\/issue\/([^/]+)(?:\/(comment|transitions))?\/?$/;

const send = (res, code, body, type = 'application/json') => {
  if (body === undefined) return res.writeHead(code).end();
  res.writeHead(code, { 'Content-Type': `${type}; charset=utf-8` }).end(type === 'application/json' ? JSON.stringify(body) : body);
};
const readJson = (req) => new Promise((resolve, reject) => {
  let b = '';
  req.setEncoding('utf8');
  req.on('data', (c) => { b += c; if (b.length > BODY_MAX) reject(jiraError(413, 'Request body too large')); });
  req.on('end', () => { try { resolve(b ? JSON.parse(b) : {}); } catch { reject(jiraError(400, 'Unexpected character in the JSON body')); } });
  req.on('error', reject);
});
const esc = (s) => String(s ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
const list = (v) => (Array.isArray(v) ? v.join(',') : v);

// El formulario de la página (application/x-www-form-urlencoded)
const readForm = (req) => new Promise((resolve, reject) => {
  let b = '';
  req.setEncoding('utf8');
  req.on('data', (c) => { b += c; if (b.length > BODY_MAX) reject(jiraError(413, 'Request body too large')); });
  req.on('end', () => resolve(new URLSearchParams(b)));
  req.on('error', reject);
});
const when = (s) => esc(String(s || '').slice(0, 16).replace('T', ' '));

// Quien cambia el ticket desde la página: el equipo al que se escaló, para simular su respuesta
export const DEV = { name: 'desarrollo', displayName: 'Equipo de desarrollo (Jira falso)', access: 'write' };

// La página de un ticket: para leerlo desde el enlace de SIA y, para probar, simular lo que haría el equipo al que se
// escaló: cambiarle el estado (a uno terminado, como Cerrada, se resuelve) y comentar. Los comentarios, el más
// reciente primero (los de SIA, como las reclamaciones, se ven arriba).
const page = (title, body) => `<!doctype html><html lang="es"><head><meta charset="utf-8"><title>${esc(title)}</title>
<style>body{font:14px/1.5 system-ui,sans-serif;max-width:900px;margin:24px auto;padding:0 16px;color:#172b4d}h1{font-size:20px}
.meta{color:#5e6c84}.st{display:inline-block;padding:0 6px;border-radius:3px;background:#dfe1e6;font-weight:600;font-size:12px}
.st.done{background:#e3fcef;color:#006644}pre{white-space:pre-wrap;font:inherit;background:#f4f5f7;padding:10px;border-radius:3px}
.c{border-top:1px solid #dfe1e6;padding:8px 0}.c.sia{background:#deebff33}
.c.cierre{background:#e3fcef66;border-left:3px solid #36b37e;padding-left:8px}.st.cierre{background:#36b37e;color:#fff}
.fake{background:#fffae6;padding:6px 10px;border-radius:3px}a{color:#0052cc}
.sim{display:flex;flex-wrap:wrap;gap:16px;padding:12px;margin:16px 0;border:1px dashed #c1c7d0;border-radius:3px;background:#fafbfc}
.sim form{display:flex;gap:8px;align-items:flex-start;flex:1;min-width:260px}.sim textarea{flex:1;min-height:60px;font:inherit}
.sim select,.sim button{font:inherit;padding:4px 8px}.ok{background:#e3fcef;padding:6px 10px;border-radius:3px}</style></head><body>
<p class="fake">Jira falso (entorno de pruebas de SIA)</p>${body}</body></html>`;
// sia: los nombres de quien entra con token (SIA): sus comentarios se marcan «desde SIA». En un ticket terminado, el
// comentario de cierre, el que da el equipo de desarrollo: su último comentario (el más reciente que no es de SIA)
const issuePage = (i, transitions, { done = '', sia = new Set() } = {}) => {
  const f = i.fields;
  const comments = [...(f.comment?.comments || [])].reverse();
  const final = f.status?.statusCategory?.key === 'done';
  const cierre = final ? comments.find((c) => !sia.has(c.author?.name)) : null;
  return page(`${i.key} ${f.summary || ''}`, `<p><a href="/">Todos</a></p>
${done ? `<p class="ok">${esc(done)}</p>` : ''}
<h1>${esc(i.key)} · ${esc(f.summary)}</h1>
<p class="meta"><span class="st${final ? ' done' : ''}">${esc(f.status?.name)}</span> · ${esc(f.issuetype?.name)} · ${esc(f.priority?.name || 'sin prioridad')} · ${esc(f.project?.name)}
 · creado ${when(f.created)}${f.resolutiondate ? ` · resuelto ${when(f.resolutiondate)}` : ''}
 · asignado: ${esc(f.assignee?.displayName || 'nadie')}</p>
<div class="sim">
  <form method="post" action="/browse/${esc(i.key)}/transition"><label>Simular: pasar a
    <select name="to">${transitions.map((t) => `<option value="${esc(t.id)}">${esc(t.name)}${t.to.statusCategory?.key === 'done' ? ' (terminado: se resuelve)' : ''}</option>`).join('')}</select></label>
    <button>Cambiar estado</button></form>
  <form method="post" action="/browse/${esc(i.key)}/comment"><textarea name="body" placeholder="Simular un comentario del equipo…" required></textarea><button>Comentar</button></form>
</div>
<pre>${esc(f.description || 'Sin descripción.')}</pre>
<h2>Comentarios (${comments.length}), el más reciente primero</h2>
${comments.map((c) => `<div class="c${sia.has(c.author?.name) ? ' sia' : ''}${c === cierre ? ' cierre' : ''}"><b>${esc(c.author?.displayName)}</b>${sia.has(c.author?.name) ? ' <span class="st">desde SIA</span>' : ''}${c === cierre ? ' <span class="st cierre" data-cierre>Comentario de cierre</span>' : ''} <span class="meta">${when(c.created)}</span><pre>${esc(c.body)}</pre></div>`).join('')}`);
};

export const createHandler = ({ jira, tokens, save }) => {
  const who = (req) => {
    const m = /^Bearer\s+(.+)$/i.exec(req.headers.authorization || '');
    const user = m && tokens[m[1].trim()];
    if (!user) throw jiraError(401, 'You are not authenticated. Authentication required to perform this operation.');
    return user;
  };
  const self = (req, key) => `http://${req.headers.host}/rest/api/2/issue/${key}`;

  const route = async (req, res) => {
    const url = new URL(req.url, 'http://jira');
    const p = url.searchParams;
    const path = url.pathname;
    if (req.method === 'GET' && path === '/') {
      const all = jira.search({ access: 'read' }, { maxResults: 1000, fields: 'summary,status,project' }).issues;
      return send(res, 200, page('Jira falso', `<h1>${all.length} tickets</h1><ul>${all.map((i) => `<li><a href="/browse/${esc(i.key)}">${esc(i.key)}</a> <span class="st">${esc(i.fields.status?.name)}</span> ${esc(i.fields.summary)}</li>`).join('')}</ul>`), 'text/html');
    }
    const browse = path.match(/^\/browse\/([^/]+)(?:\/(transition|comment))?$/);
    if (browse) {
      const key = decodeURIComponent(browse[1]);
      try {
        // simular al equipo: cambiar el estado o comentar, y de vuelta a la página con lo hecho
        if (req.method === 'POST' && browse[2]) {
          const form = await readForm(req);
          let done;
          if (browse[2] === 'transition') {
            const to = form.get('to') || '';
            jira.transition(DEV, key, to);
            done = `Estado cambiado a «${to.replace(/^t-/, '')}». En SIA se verá al mirar Jira (cada 30 min o con Refrescar en los escalados).`;
          } else {
            jira.addComment(DEV, key, form.get('body') || '');
            done = 'Comentario añadido.';
          }
          save();
          res.writeHead(303, { Location: `/browse/${encodeURIComponent(key)}?hecho=${encodeURIComponent(done)}` }).end();
          return;
        }
        if (req.method === 'GET' && !browse[2]) {
          const issue = jira.get({ access: 'read' }, key, {});
          return send(res, 200, issuePage(issue, jira.transitions({ access: 'read' }, issue.key).transitions, { done: p.get('hecho') || '', sia: new Set(Object.values(tokens).map((t) => t.name)) }), 'text/html');
        }
      } catch (e) {
        if (e.status === 404) return send(res, 404, page('No existe', `<p>${esc(key)}: no existe en el Jira falso.</p><p><a href="/">Todos</a></p>`), 'text/html');
        const why = e.body ? [...e.body.errorMessages, ...Object.values(e.body.errors || {})].join(' ') : e.message;
        return send(res, e.status || 500, page('No se pudo', `<p>No se pudo: ${esc(why)}</p><p><a href="/browse/${esc(key)}">Volver a ${esc(key)}</a></p>`), 'text/html');
      }
    }
    if (req.method === 'GET' && path === '/rest/api/2/serverInfo') return send(res, 200, { baseUrl: `http://${req.headers.host}`, version: '9.12.0', deploymentType: 'Server', serverTitle: 'Jira falso' });
    const user = who(req);
    if (req.method === 'GET' && path === '/rest/api/2/myself') return send(res, 200, { name: user.name, key: user.name, displayName: user.displayName || user.name, active: true });

    if (path === '/rest/api/2/search' && (req.method === 'GET' || req.method === 'POST')) {
      const b = req.method === 'POST' ? await readJson(req) : null;
      const arg = (k) => (b ? b[k] : p.get(k) ?? undefined);
      const validate = String(arg('validateQuery') ?? 'strict');
      const found = jira.search(user, {
        jql: arg('jql') || '', fields: list(arg('fields')), expand: list(arg('expand')) || '',
        startAt: arg('startAt'), maxResults: arg('maxResults') ?? 50, validate: validate === 'false' ? 'warn' : validate,
      });
      return send(res, 200, { expand: 'schema,names', ...found, issues: found.issues.map((i) => ({ ...i, self: self(req, i.id) })) });
    }
    if (path === '/rest/api/2/issue' && req.method === 'POST') {
      const created = jira.create(user, (await readJson(req)).fields);
      save();
      return send(res, 201, { ...created, self: self(req, created.id) });
    }
    const m = path.match(ISSUE);
    if (!m) throw jiraError(404, 'null for uri: ' + path);
    const [key, sub] = [decodeURIComponent(m[1]), m[2]];
    if (!sub && req.method === 'GET') {
      const i = jira.get(user, key, { fields: p.get('fields') ?? undefined, expand: p.get('expand') || '' });
      return send(res, 200, { expand: 'renderedFields,names,schema,changelog', ...i, self: self(req, i.id) });
    }
    if (!sub && req.method === 'PUT') {
      jira.update(user, key, (await readJson(req)).fields || {});
      save();
      return send(res, 204);
    }
    if (sub === 'comment' && req.method === 'GET') return send(res, 200, jira.comments(user, key));
    if (sub === 'comment' && req.method === 'POST') {
      const c = jira.addComment(user, key, (await readJson(req)).body);
      save();
      return send(res, 201, c);
    }
    if (sub === 'transitions' && req.method === 'GET') return send(res, 200, jira.transitions(user, key));
    if (sub === 'transitions' && req.method === 'POST') {
      jira.transition(user, key, String((await readJson(req)).transition?.id ?? ''));
      save();
      return send(res, 204);
    }
    throw jiraError(405, `Method ${req.method} not allowed`);
  };

  return async (req, res) => {
    try {
      await route(req, res);
    } catch (e) {
      if (!e.body) console.error(`[jira-falso] ${e.stack || e}`);
      send(res, e.status || 500, e.body || { errorMessages: ['Internal server error'], errors: {} });
    }
  };
};
