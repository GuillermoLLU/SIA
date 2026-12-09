import { test } from 'node:test';
import assert from 'node:assert/strict';
import { crearJiraDeEscalados } from '../jira.js';

const CON_JIRA = { baseUrl: 'https://jira.test/', token: 't0k' };
// un fetch falso: responde por «MÉTODO ruta» lo que se le diga y apunta lo pedido
const fetchFalso = (respuestas) => {
  const pedidas = [];
  const fetch = async (url, opciones) => {
    const ruta = url.replace('https://jira.test/rest/api/2/', '');
    pedidas.push({ ruta, metodo: opciones.method, cabeceras: opciones.headers, cuerpo: opciones.body && JSON.parse(opciones.body) });
    const r = respuestas[`${opciones.method} ${ruta.split('?')[0]}`];
    if (r instanceof Error) throw r;
    const { status = 200, cuerpo = '' } = r ?? { status: 500 };
    return { status, ok: status < 300, text: async () => (typeof cuerpo === 'string' ? cuerpo : JSON.stringify(cuerpo)) };
  };
  return { fetch, pedidas };
};
const jiraCon = (respuestas, configuracion = CON_JIRA) => {
  const f = fetchFalso(respuestas);
  return { jira: crearJiraDeEscalados({ configuracion: () => configuracion, fetch: f.fetch }), pedidas: f.pedidas };
};

const TICKET = {
  key: 'ERA-7', fields: {
    summary: 'Falla el stock', status: { name: 'Resuelto', statusCategory: { key: 'done' } }, priority: { name: 'Alta' }, issuetype: { name: 'Bug' }, project: { key: 'ERA' },
    customfield_18260: { value: 'Equipo ERA' }, assignee: { displayName: 'Bea' }, reporter: { displayName: 'Ana' }, created: '2026-12-01T09:00:00.000+0100',
    updated: '2026-12-02T10:00:00.000+0100', resolutiondate: '2026-12-02T10:00:00.000+0100', description: 'Detalle',
    comment: { comments: Array.from({ length: 6 }, (_, n) => ({ author: n === 5 ? { name: 'eva' } : { displayName: `P${n}` }, created: '2026-12-02T10:00:00.000+0100', ...(n === 4 ? {} : { body: `c${n}` }) })) },
  },
};

test('detalle: el ticket con lo que se enseña y sus 5 últimos comentarios, el más reciente primero; null si no existe', async () => {
  const { jira, pedidas } = jiraCon({ 'GET issue/ERA-7': { cuerpo: TICKET }, 'GET issue/NO-1': { status: 404 } });
  const d = await jira.detalle('ERA-7');
  assert.deepEqual({ ...d, comments: d.comments.map((c) => [c.by, c.text]) }, {
    key: 'ERA-7', summary: 'Falla el stock', status: 'Resuelto', done: true, priority: 'Alta', type: 'Bug', project: 'ERA', team: 'Equipo ERA', assignee: 'Bea',
    reporter: 'Ana', created: '2026-12-01 09:00:00', updated: '2026-12-02 10:00:00', resolved: '2026-12-02 10:00:00', description: 'Detalle',
    comments: [['eva', 'c5'], ['P4', ''], ['P3', 'c3'], ['P2', 'c2'], ['P1', 'c1']], total: 6,
  });
  assert.equal(d.comments[0].at, '2026-12-02 10:00:00');
  assert.match(pedidas[0].ruta, /^issue\/ERA-7\?fields=summary,status,.*comment,customfield_18260$/);
  assert.deepEqual(pedidas[0].cabeceras, { Authorization: 'Bearer t0k', Accept: 'application/json' });
  assert.equal(await jira.detalle('NO-1'), null);
});

test('detalle: un ticket sin campos sale vacío; el nombre del equipo, si lo trae', async () => {
  const { jira } = jiraCon({ 'GET issue/ERA-1': { cuerpo: { key: 'ERA-1' } }, 'GET issue/ERA-2': { cuerpo: { key: 'ERA-2', fields: { project: { name: 'Era' }, customfield_18260: { name: 'eq' }, status: { name: 'En curso' } } } } });
  const vacio = await jira.detalle('ERA-1');
  assert.deepEqual([vacio.summary, vacio.status, vacio.done, vacio.project, vacio.team, vacio.created, vacio.comments, vacio.total], ['', '', false, '', '', '', [], 0]);
  const otro = await jira.detalle('ERA-2');
  assert.deepEqual([otro.project, otro.team, otro.done], ['Era', 'eq', false]);
});

test('comentar, las transiciones y transicionar: con su cuerpo en JSON', async () => {
  const { jira, pedidas } = jiraCon({
    'POST issue/ERA-7/comment': { status: 201, cuerpo: { id: '99' } },
    'GET issue/ERA-7/transitions': { cuerpo: { transitions: [{ id: 11, name: 'Reabrir', to: { name: 'Abierto', statusCategory: { key: 'new' } } }, { id: 12 }] } },
    'POST issue/ERA-7/transitions': { status: 204 },
    'GET issue/ERA-8/transitions': { cuerpo: {} },
  });
  assert.deepEqual(await jira.comentar('ERA-7', 'Hola'), { id: '99' });
  assert.deepEqual(pedidas[0].cuerpo, { body: 'Hola' });
  assert.equal(pedidas[0].cabeceras['Content-Type'], 'application/json');
  assert.deepEqual(await jira.transiciones('ERA-7'), [{ id: '11', name: 'Reabrir', to: { name: 'Abierto', category: 'new' } }, { id: '12', name: '', to: { name: '', category: '' } }]);
  assert.deepEqual(await jira.transiciones('ERA-8'), []);
  assert.equal(await jira.transicionar('ERA-7', '11'), undefined);
  assert.deepEqual(pedidas.at(-1).cuerpo, { transition: { id: '11' } });
});

test('sin Jira configurado: listo es false y todo da 409, sin pedir nada', async () => {
  const { jira, pedidas } = jiraCon({}, { baseUrl: 'https://jira.test', token: '' });
  assert.equal(jira.listo(), false);
  await assert.rejects(jira.detalle('ERA-7'), (e) => e.status === 409 && /para ver el escalado/.test(e.message));
  await assert.rejects(jira.comentar('ERA-7', 'x'), (e) => e.status === 409 && e.message === 'Configura Jira en ⚙️ Credenciales → Jira (o enciende el Sandbox).');
  assert.equal(pedidas.length, 0);
  assert.equal(jiraCon({}).jira.listo(), true);
});

test('lo que falla, explicado: sin llegar, un token rechazado o un error de Jira', async () => {
  const { jira } = jiraCon({ 'GET issue/ERA-7': new Error('fetch failed'), 'POST issue/ERA-7/comment': { status: 401 }, 'GET issue/ERA-7/transitions': { status: 500 } });
  await assert.rejects(jira.detalle('ERA-7'), (e) => e.status === 503 && /No se llega a Jira/.test(e.message));
  await assert.rejects(jira.comentar('ERA-7', 'x'), (e) => /rechazado el token/.test(e.message));
  await assert.rejects(jira.transiciones('ERA-7'), (e) => e.message === 'Jira: HTTP 500');
});
