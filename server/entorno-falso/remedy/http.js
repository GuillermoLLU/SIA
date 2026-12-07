// Las rutas del Remedy falso, las de la API REST de Helix (AR System):
//   POST   /api/jwt/login                     usuario y contraseña (formulario) → token en texto
//   POST   /api/jwt/logout
//   GET    /api/arsys/v1/entry/{form}         ?q=&fields=values(A,B)&sort=A.asc&offset=&limit=
//   GET    /api/arsys/v1/entry/{form}/{id}
//   PUT    /api/arsys/v1/entry/{form}/{id}    { values } → 204
//   POST   /api/arsys/v1/entry/{form}         { values } → 201 con Location
// Los rechazos salen como en Remedy: su estado y la lista de mensajes ARERR.
// save(): guardar los datos tras cada escritura.
const ENTRY = /^\/api\/arsys\/v1\/entry\/([^/]+)(?:\/([^/]+))?\/?$/;
const BODY_MAX = 1_000_000;

const send = (res, code, body, headers = {}) => {
  if (body === undefined) res.writeHead(code, headers).end();
  else if (typeof body === 'string') res.writeHead(code, { 'Content-Type': 'text/plain; charset=utf-8', ...headers }).end(body);
  else res.writeHead(code, { 'Content-Type': 'application/json', ...headers }).end(JSON.stringify(body));
};
const badRequest = (text) => Object.assign(new Error(text), {
  status: 400, messages: [{ messageType: 'ERROR', messageNumber: null, messageText: text, messageAppendedText: null }],
});

const readText = (req) => new Promise((resolve, reject) => {
  let b = '';
  req.setEncoding('utf8');
  req.on('data', (c) => { b += c; if (b.length > BODY_MAX) reject(badRequest('Request body too large')); });
  req.on('end', () => resolve(b));
  req.on('error', reject);
});
const readValues = async (req) => {
  let body;
  try { body = JSON.parse(await readText(req)); } catch { throw badRequest('Invalid JSON'); }
  if (!body?.values || typeof body.values !== 'object' || Array.isArray(body.values)) throw badRequest('Missing values');
  return body.values;
};

// fields=values(A,B) → ['A', 'B']
const fieldsOf = (s) => {
  const m = s?.match(/^values\((.*)\)$/);
  return m ? m[1].split(',').map((f) => f.trim()).filter(Boolean) : undefined;
};
const intOf = (s) => (s === null ? undefined : Math.max(0, Number.parseInt(s, 10) || 0));

export const createHandler = ({ remedy, sessions, save }) => {
  const entryUrl = (req, form, id) => `http://${req.headers.host}/api/arsys/v1/entry/${encodeURIComponent(form)}${id ? `/${id}` : ''}`;
  const entry = (req, form, id, values) => ({ values, _links: { self: [{ href: entryUrl(req, form, id) }] } });
  const idOf = (values) => values['Request ID'] ?? values['Work Log ID'];

  const route = async (req, res) => {
    const url = new URL(req.url, 'http://remedy');
    if (req.method === 'POST' && url.pathname === '/api/jwt/login') {
      const form = new URLSearchParams(await readText(req));
      return send(res, 200, sessions.login(form.get('username') ?? '', form.get('password') ?? ''));
    }
    if (req.method === 'POST' && url.pathname === '/api/jwt/logout') {
      sessions.logout(req.headers.authorization);
      return send(res, 204);
    }
    const m = url.pathname.match(ENTRY);
    if (!m) return send(res, 404, [{ messageType: 'ERROR', messageNumber: null, messageText: 'Not found', messageAppendedText: url.pathname }]);
    const user = sessions.who(req.headers.authorization);
    const [form, id] = [decodeURIComponent(m[1]), m[2] && decodeURIComponent(m[2])];
    const fields = fieldsOf(url.searchParams.get('fields'));

    if (req.method === 'GET' && id) return send(res, 200, entry(req, form, id, remedy.get(user, form, id, fields)));
    if (req.method === 'GET') {
      const p = url.searchParams;
      const found = remedy.search(user, form, {
        q: p.get('q') ?? undefined, sort: p.get('sort') ?? undefined, fields, offset: intOf(p.get('offset')), limit: intOf(p.get('limit')),
      });
      // sin fields, cada entrada lleva su id; con fields, solo lo pedido (y el enlace sale sin id)
      return send(res, 200, { entries: found.map((v) => entry(req, form, idOf(v), v)), _links: { self: [{ href: `http://${req.headers.host}${req.url}` }] } });
    }
    if (req.method === 'PUT' && id) {
      remedy.update(user, form, id, await readValues(req));
      save();
      return send(res, 204);
    }
    if (req.method === 'POST' && !id) {
      const created = remedy.create(user, form, await readValues(req));
      save();
      return send(res, 201, undefined, { Location: entryUrl(req, form, created) });
    }
    return send(res, 405, [{ messageType: 'ERROR', messageNumber: null, messageText: 'Method not allowed', messageAppendedText: req.method }]);
  };

  return async (req, res) => {
    try {
      await route(req, res);
    } catch (e) {
      if (!e.messages) console.error(`[remedy-falso] ${e.stack || e}`);
      send(res, e.status || 500, e.messages || [{ messageType: 'ERROR', messageNumber: null, messageText: 'Internal error', messageAppendedText: null }]);
    }
  };
};
