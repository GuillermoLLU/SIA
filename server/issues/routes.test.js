import test from 'node:test';
import assert from 'node:assert/strict';
import { createIssuesService } from './service.js';
import { issuesRoutes } from './routes.js';
import { MAX_IMAGES } from './draft.js';

const issue = (id, o = {}) => ({ id, center: '100', text: id, priority: 'HIGH', status: 'ASSIGNED', assignee: '', prio: false,
  reported: '2026-10-01 10:00', modified: '', resolved: '', notes: 'detalle', changes: [], ...o });
const ISSUES = [issue('INC1'), issue('INC2', { prio: true }), issue('INC3', { assignee: 'ANA LOPEZ GARCIA', status: 'PENDING' })];
const WHO = { user: { id: 'u-ana', name: 'Ana López' }, accessToken: 'jwt' };
const CATALOGS = { product: [['AYS BR', 'ECOM CADENAS', 'PACKING', '453-GESTIÓN'], ['AYS PL', 'ECOM ZARA', '', '']], operational: [['BUG DEL SISTEMA'], ['DATOS MAESTROS'], ['USUARIOS']] };
// lo que ve un ticket de incidencia: sin las de petición y, en producto, cada uno también con el nombre simulado GESTION
const INCIDENT_CATALOGS = { product: [...CATALOGS.product, ['AYS BR', 'ECOM CADENAS', 'PACKING', 'GESTION'], ['AYS PL', 'ECOM ZARA', '', 'GESTION']], operational: [['DATOS MAESTROS']] };   // sin BUG DEL SISTEMA: no se elige a mano

const setup = (claims = [], { issues = ISSUES, broken, transfers = [], rules = [], who = WHO, jira, jiraUrl, remedyFails, teamNotes, catalogs = CATALOGS, linkable = true, done = [], jiraApi, jiraComments } = {}) => {
  const calls = [];
  const platform = {
    rpc: async (jwt, fn, args) => {
      calls.push([fn, args]);
      if (fn === 'platform_issue_claims') return claims;
      if (fn === 'platform_my_issue_events') return [];
      if (fn === 'platform_list_rules') return rules;
      if (fn === 'platform_issue_teammates') return [{ id: 'u-ana', name: 'Ana López' }, { id: 'u-luis', name: 'Luis' }];
      if (fn === 'platform_claim_next_issue') return args.p_candidates[0] ?? null;
      if (fn === 'platform_issue_events') return args.p_issue === 'INC1' ? [{ id: 1, action: 'claimed', actor_name: 'Ana López', from_name: null, to_name: 'Ana López', happened_at: '2026-10-06T08:00:00+00:00' }] : [];
      if (fn === 'platform_issue_notes' && teamNotes) return teamNotes;
      if (fn === 'platform_issue_notes') return args.p_issue === 'INC1' ? [
        { id: 5, author_id: 'u-ana', author_name: 'Ana López', kind: 'note', body: 'ojo', created_at: '2026-10-04T09:00:00+00:00', edited_at: null },
        { id: 6, author_id: 'u-luis', author_name: 'Luis', kind: 'note', body: 'ajena', created_at: '2026-10-04T09:30:00+00:00', edited_at: null },
        { id: 7, author_id: 'u-ana', author_name: 'Ana López', kind: 'note', body: 'vieja', created_at: '2026-10-01T09:00:00+00:00', edited_at: null },
      ] : [];
      if (fn === 'platform_add_issue_note') return 9;
      if (fn === 'platform_my_transfers') return transfers;
      return null;
    },
  };
  const loads = { n: 0 };
  const imports = [];
  const writes = [];
  const links = [];
  const source = {
    // las resueltas y cerradas del periodo, de Remedy (aquí, las de done); sin Remedy, null
    resolved: async () => (linkable ? done : null),
    // incidencias por número, de Remedy ahora (las de la foto y las de done)
    incidents: async (numbers) => new Map(numbers.map((n) => [n, [...issues, ...done].find((i) => i.id === n)]).filter(([, i]) => i)),
    // las relaciones en Remedy: las de la foto, como si se miraran ahora; sin Remedy, null
    relations: async (numbers) => (linkable ? new Map(numbers.map((n) => { const i = [...issues, ...done].find((x) => x.id === n); return [n, { parent: i?.parent || '', children: i?.children || [] }]; })) : null),
    relate: async (child, parent) => { if (remedyFails) throw Object.assign(new Error(remedyFails), { status: 400 }); links.push([child, parent]); return linkable; },
    fresh: async () => {},
    catalogs: async () => catalogs,
    write: async (id, values) => {
      if (remedyFails) throw Object.assign(new Error(remedyFails), { status: 400 });
      writes.push([id, values]);
      return true;
    },
    note: async (id, values) => {
      if (remedyFails) throw Object.assign(new Error(remedyFails), { status: 400 });
      writes.push(['nota', id, values]);
      return true;
    },
    load: () => { loads.n++; return { taken: '2026-10-04T09:44:00.000Z', issues }; },
    importCsv: async (chunks, name) => { const got = [name]; for await (const c of chunks) got.push(c); imports.push(got); return { file: name, taken: 't', issues: 1 }; },
  };
  const store = new Map();
  const drafts = {
    get: (u, i) => store.get(`${u}/${i}`) ?? null,
    setText: (u, i, f) => { store.set(`${u}/${i}`, { ...store.get(`${u}/${i}`), ...f }); return 'at'; },
    addImage: (u, i, f) => { const d = { images: [], ...store.get(`${u}/${i}`) }; const n = (d.images.at(-1)?.n ?? 0) + 1; d.images = [...d.images, { n, name: f.name, type: f.type, size: f.data.length, data: f.data }]; store.set(`${u}/${i}`, d); return { at: 'at', n }; },
    getImage: (u, i, n) => store.get(`${u}/${i}`)?.images.find((im) => im.n === n) ?? null,
    dropImage: (u, i, n) => { const d = store.get(`${u}/${i}`); if (d) d.images = d.images.filter((im) => im.n !== n); return 'at'; },
    drop: (u, i) => { store.delete(`${u}/${i}`); },
    getEscalate: (u, i) => store.get(`esc:${u}/${i}`) ?? null,
    setEscalate: (u, i, f) => { store.set(`esc:${u}/${i}`, f); return 'at'; },
    dropEscalate: (u, i) => { store.delete(`esc:${u}/${i}`); },
  };
  const route = issuesRoutes(createIssuesService({ source, platform, drafts: broken === undefined ? drafts : broken, jira, jiraUrl, jiraApi, jiraComments, now: () => new Date('2026-10-04T12:00:00Z') }), { json: (res, status, body) => Object.assign(res, { status, body }), readBody: async (req) => req.body || {} });
  const call = async (method, path, body, query = '') => {
    const res = {}, req = { method, body, setEncoding() {}, resume() {}, [Symbol.asyncIterator]: async function* () { yield body; } };
    await route(req, res, path, who, new URLSearchParams(query)); return res;
  };
  return { call, calls, loads, imports, store, writes, links };
};

test('GET /: libres, la siguiente y mi mesa (responsable en Remedy o cogida en SIA)', async () => {
  const { body } = await setup([{ issue_id: 'INC1', user_id: 'u-ana', user_name: 'Ana López' }]).call('GET', []);
  assert.equal(body.free, 1);
  assert.deepEqual(body.desk.map((i) => [i.id, i.claimed]), [['INC1', true], ['INC3', false]]);
  assert.equal(body.desk[0].notes, undefined);
  assert.equal(body.next.id, 'INC2');
  assert.equal(body.history.weeks.length, 12);
  assert.deepEqual(body.today, { resolved: 0, sga: 0, sisu: 0 });
});

test('GET /: la que me han traspasado sale marcada con de quién viene y el motivo', async () => {
  const { body } = await setup([{ issue_id: 'INC1', user_id: 'u-ana', user_name: 'Ana López' }],
    { transfers: [{ issue_id: 'INC1', from_name: 'Luis', happened_at: '2026-10-29T10:00:00+00:00', reason: 'Es de tu centro.' }] }).call('GET', []);
  assert.deepEqual(body.desk.find((i) => i.id === 'INC1').transferred, { from: 'Luis', at: '2026-10-29T10:00:00+00:00', reason: 'Es de tu centro.' });
  assert.equal(body.desk.find((i) => i.id === 'INC3').transferred, undefined);
});

test('POST /next: manda la cola en orden de la regla y devuelve la que se lleva', async () => {
  const { call, calls } = setup();
  const r = await call('POST', ['next'], {});
  assert.deepEqual(r.body, { id: 'INC2' });
  assert.deepEqual(calls.at(-1), ['platform_claim_next_issue', { p_candidates: ['INC2', 'INC1'] }]);
});

test('la cola de cada uno, solo de sus orígenes: con SISU no le toca una de SGA', async () => {
  const issues = [...ISSUES, issue('INC4', { sisu: true, priority: 'LOW' })];
  const sisu = setup([], { issues, who: { ...WHO, user: { ...WHO.user, groups: ['SISU'] } } });
  const desk = (await sisu.call('GET', [])).body;
  assert.equal(desk.next.id, 'INC4');
  assert.equal(desk.free, 1, 'la cola cuenta solo lo que puede coger: lo de SISU');
  assert.deepEqual((await sisu.call('POST', ['next'], {})).body, { id: 'INC4' });
  assert.deepEqual(sisu.calls.at(-1), ['platform_claim_next_issue', { p_candidates: ['INC4'] }]);
  const none = setup([], { who: { ...WHO, user: { ...WHO.user, groups: [] } } });
  assert.equal((await none.call('GET', [])).body.next, null, 'sin conocimiento, ninguna');
});

test('la cola va en el orden de la regla de la persona (su rol o personalizada); sin regla, la básica', async () => {
  const rules = [{ id: 'r-sev', name: 'Criticidad', criteria: ['severity'], builtin: false }];
  const issues = [...ISSUES, issue('INC4', { priority: 'CRITICAL' })];
  const sev = setup([], { issues, rules, who: { ...WHO, user: { ...WHO.user, rule: 'r-sev' } } });
  assert.equal((await sev.call('GET', [])).body.next.id, 'INC4');
  assert.deepEqual((await sev.call('POST', ['next'], {})).body, { id: 'INC4' });
  const basic = setup([], { issues, rules });
  assert.equal((await basic.call('GET', [])).body.next.id, 'INC2');
  assert.deepEqual((await basic.call('POST', ['next'], { rule: 'r-sev' })).body, { id: 'INC2' });   // pedir otra regla no cambia la suya
});

test('GET /:id: el detalle completo, quién la tiene, su recurrencia y su histórico en SIA', async () => {
  const { body } = await setup([{ issue_id: 'INC1', user_id: 'u-ana', user_name: 'Ana López', claimed_at: '2026-10-06T08:00:00Z' }]).call('GET', ['INC1']);
  assert.equal(body.issue.notes, 'detalle');
  assert.deepEqual(body.issue.claimedBy, { id: 'u-ana', name: 'Ana López', at: '2026-10-06T08:00:00Z' });
  assert.deepEqual(body.recurrence.candidates.map((i) => i.id), ['INC2', 'INC3'], 'la recurrencia: las abiertas del mismo centro');
  assert.deepEqual(body.timeline.map((t) => [t.type, t.by, t.text]), [['note', 'Ana López', 'vieja'], ['note', 'Ana López', 'ojo'], ['note', 'Luis', 'ajena'], ['claimed', 'Ana López', undefined]]);
  assert.equal(body.timeline[1].byId, 'u-ana');
});

test('traspasar: a la base con el compañero, el motivo limpio y el origen de la issue; sin compañero válido o sin motivo, 400', async () => {
  const { call, calls, loads } = setup();
  loads.n = 0;
  assert.deepEqual((await call('POST', ['INC1', 'transfer'], { to: '11111111-1111-1111-1111-111111111111', comment: '  Lleva dos llamadas.  ' })).body, { ok: true });
  assert.deepEqual(calls.at(-1), ['platform_transfer_issue', { p_issue: 'INC1', p_to: '11111111-1111-1111-1111-111111111111', p_comment: 'Lleva dos llamadas.', p_origin: 'SGA' }]);
  assert.equal(loads.n, 1, 'la foto, para saber su origen');
  loads.n = 0;
  const n = calls.length;
  assert.equal((await call('POST', ['INC1', 'transfer'], { to: '11111111-1111-1111-1111-111111111111', comment: '   ' })).status, 400);
  assert.equal((await call('POST', ['INC1', 'transfer'], { to: '11111111-1111-1111-1111-111111111111' })).status, 400);
  assert.equal((await call('POST', ['INC1', 'transfer'], { to: 'luis', comment: 'motivo' })).status, 400);
  assert.equal((await call('POST', ['INC1', 'transfer'], { to: '11111111-1111-1111-1111-111111111111', comment: 5 })).status, 400);
  assert.equal(calls.length, n, 'nada llega a la base sin compañero y motivo');
  assert.equal(loads.n, 0);
});

test('GET /search: por su número, sea de quien sea, con quién la tiene en SIA; con menos de cuatro cifras, nada', async () => {
  const issues = [issue('INC000027680016'), issue('INC000027680871')];
  const { call } = setup([{ issue_id: 'INC000027680016', user_id: 'u-luis', user_name: 'Luis', claimed_at: '2026-10-04T09:00:00Z' }], { issues });
  const { status, body } = await call('GET', ['search'], undefined, 'q=0016');
  assert.equal(status, 200);
  assert.deepEqual(body.results.map((r) => [r.id, r.holder]), [['INC000027680016', 'Luis']], 'una que no es mía también');
  assert.deepEqual((await call('GET', ['search'], undefined, 'q=276')).body, { results: [] });
  assert.deepEqual((await call('GET', ['search'])).body, { results: [] });
});

test('notas: añadir devuelve el id; vacía, 400; el histórico, aparte', async () => {
  const { call, calls } = setup();
  assert.deepEqual((await call('POST', ['INC1', 'notes'], { body: ' El centro confirma. ' })).body, { id: 9, remedy: true });
  assert.deepEqual(calls.at(-1), ['platform_add_issue_note', { p_issue: 'INC1', p_body: 'El centro confirma.', p_visibility: 'internal', p_tag: null }]);
  await call('POST', ['INC1', 'notes'], { body: 'Os escribimos.', visibility: 'public', tag: 'INF' });
  assert.deepEqual(calls.at(-1), ['platform_add_issue_note', { p_issue: 'INC1', p_body: 'Os escribimos.', p_visibility: 'public', p_tag: 'INF' }]);
  const n = calls.length;
  assert.equal((await call('POST', ['INC1', 'notes'], { body: '   ' })).status, 400);
  assert.equal((await call('POST', ['INC1', 'notes'], {})).status, 400);
  assert.equal((await call('POST', ['INC1', 'notes'], { body: 'x', visibility: 'secreta' })).status, 400);
  assert.equal((await call('POST', ['INC1', 'notes'], { body: 'x', tag: 'OTRA' })).status, 400);
  assert.equal(calls.length, n, 'lo que no vale no llega a la base');
  const { body } = await call('GET', ['INC1', 'timeline']);
  assert.deepEqual(body.timeline.map((t) => t.type), ['note', 'note', 'note', 'claimed']);
  assert.deepEqual((await call('GET', ['INC2', 'timeline'])).body, { timeline: [] });
});

test('editar una nota: la propia reciente va a la base; la ajena o la de hace más de 24 h, 403 con el motivo; vacía 400; id raro 404', async () => {
  const { call, calls } = setup();
  assert.deepEqual((await call('PUT', ['INC1', 'notes', '5'], { body: ' corregida ' })).body, { ok: true });
  assert.deepEqual(calls.at(-1), ['platform_edit_issue_note', { p_note: 5, p_body: 'corregida' }]);
  const n = calls.length;
  const ajena = await call('PUT', ['INC1', 'notes', '6'], { body: 'x' });
  assert.equal(ajena.status, 403); assert.match(ajena.body.error, /tus propias notas/);
  const vieja = await call('PUT', ['INC1', 'notes', '7'], { body: 'x' });
  assert.equal(vieja.status, 403); assert.match(vieja.body.error, /24 horas/);
  assert.equal((await call('PUT', ['INC1', 'notes', '99'], { body: 'x' })).status, 403);
  assert.equal((await call('PUT', ['INC1', 'notes', '5'], { body: '  ' })).status, 400);
  assert.equal((await call('PUT', ['INC1', 'notes', 'abc'], { body: 'x' })).status, 404);
  assert.equal(calls.filter((c) => c[0] === 'platform_edit_issue_note').length, 1, 'solo la válida llega a la base');
  assert.ok(calls.length > n);
});

test('ids raros: 404; devolver: a la base, con su justificación como nota interna (en SIA y en Remedy); sin ella, no', async () => {
  const { call, calls, writes } = setup();
  assert.equal((await call('GET', ['x;drop'])).status, 404);
  assert.equal((await call('GET', ['INC9'])).status, 404);
  assert.equal((await call('POST', ['INC1', 'release'], { reason: '  ' })).status, 400);
  assert.equal((await call('POST', ['INC1', 'release'])).status, 400);
  assert.equal(calls.filter(([fn]) => fn === 'platform_release_issue').length, 0, 'sin justificación, no se devuelve');
  assert.deepEqual((await call('POST', ['INC1', 'release'], { reason: ' No es de SGA ' })).body, { ok: true });
  const fns = calls.map(([fn]) => fn);
  assert.ok(fns.indexOf('platform_release_issue') < fns.indexOf('platform_add_issue_note'), 'primero se devuelve');
  assert.deepEqual(calls.find(([fn]) => fn === 'platform_add_issue_note')[1], { p_issue: 'INC1', p_body: 'Devuelta a la cola: No es de SGA', p_visibility: 'internal', p_tag: null });
  assert.deepEqual(writes.at(-1), ['nota', 'INC1', { 'Detailed Description': 'Devuelta a la cola: No es de SGA', 'View Access': 'Internal' }]);
});

test('asignármela: a la base, con el origen de la foto (la base comprueba que lo conozco)', async () => {
  const { call, calls } = setup();
  assert.deepEqual((await call('POST', ['INC1', 'take'])).body, { ok: true });
  assert.deepEqual(calls.at(-1), ['platform_take_issue', { p_issue: 'INC1', p_origin: 'SGA' }]);
});

test('GET /teammates: el equipo de Incidencias sin mí, sin leer la foto; un fallo de la base, con su estado', async () => {
  const { call, loads } = setup();
  assert.deepEqual((await call('GET', ['teammates'])).body, { teammates: [{ id: 'u-luis', name: 'Luis' }] });
  assert.equal(loads.n, 0);
  const broken = issuesRoutes({ desk: async () => { throw Object.assign(new Error('sin red'), { status: 503 }); } }, { json: (res, status, body) => Object.assign(res, { status, body }), readBody: async () => ({}) });
  const res = {}; await broken({ method: 'GET' }, res, [], WHO);
  assert.deepEqual([res.status, res.body], [503, { error: 'sin red' }]);
});

test('GET /: los escalados del equipo, de todos, con el estado de su Jira y cuándo se miró', async () => {
  const issues = [...ISSUES, issue('INC4', { status: 'PENDING', vendorTicket: 'TEC: SISUPAC-9211', assignee: 'LUIS PEREZ' }), issue('INC5', { status: 'PENDING', vendorTicket: 'SISUPAC-9300' })];
  const jira = { states: () => new Map([['SISUPAC-9300', { state: 'resolved', at: '2026-10-04 08:00' }]]), checkedAt: () => '2026-10-04T10:30:00.000Z', check: async () => {} };
  const { body } = await setup([{ issue_id: 'INC5', user_id: 'u-luis', user_name: 'Luis' }], { issues, jira, jiraUrl: () => 'https://jira.ejemplo' }).call('GET', []);
  assert.equal(body.escalations.checkedAt, '2026-10-04T10:30:00.000Z');
  assert.deepEqual(body.escalations.items.map((e) => [e.id, e.owner, e.mine, e.jira.key, e.jira.state]),
    [['INC5', 'Luis', false, 'SISUPAC-9300', 'resolved'], ['INC4', 'LUIS PEREZ', false, 'SISUPAC-9211', 'open']]);
  assert.equal(body.escalations.items[0].jira.url, 'https://jira.ejemplo/browse/SISUPAC-9300');
});

test('GET /: sin vigía de Jira, los escalados salen abiertos y sin mirar', async () => {
  const { body } = await setup([], { issues: [issue('INC4', { status: 'PENDING', vendorTicket: 'SISUPAC-1' })] }).call('GET', []);
  assert.deepEqual(body.escalations, { checkedAt: null, items: [body.escalations.items[0]] });
  assert.equal(body.escalations.items[0].jira.state, 'open');
});

test('POST /escalations/check: mira los Jira ahora y dice cuándo', async () => {
  let checks = 0;
  const jira = { states: () => new Map(), checkedAt: () => (checks ? '2026-10-04T12:00:00.000Z' : null), check: async () => { checks++; } };
  const { body } = await setup([], { jira }).call('POST', ['escalations', 'check'], {});
  assert.deepEqual([checks, body], [1, { checkedAt: '2026-10-04T12:00:00.000Z' }]);
});

test('POST /csv: carga el cuerpo con el nombre del fichero; sin nombre .csv, 400', async () => {
  const { call, imports } = setup();
  assert.deepEqual((await call('POST', ['csv'], 'csv', 'name=issues_2026.csv')).body, { meta: { file: 'issues_2026.csv', taken: 't', issues: 1 } });
  assert.deepEqual(imports, [['issues_2026.csv', 'csv']]);
  assert.equal((await call('POST', ['csv'], 'csv', 'name=datos.xlsx')).status, 400);
  assert.equal((await call('POST', ['csv'], 'csv', 'name=../x.csv')).status, 400);
  assert.equal(imports.length, 1);
});

// Resolver: INC4 es mía (responsable en Remedy), abierta y con todas las notas;
// INC5, mía pero ya resuelta; INC1, de nadie; INC6, mía pero sin diagnóstico.
const note = (tag) => ({ at: '2026-10-28 10:00', who: 'ANA', text: `[${tag}] hecho` });
const NOTES = ['SITUACION INICIAL', 'RECURRENCIA', 'ANTECEDENTES', 'ANALISIS', 'DIAGNOSTICO'].map(note);
// la de Ana, con las notas del método y la categorización completa (con título): se puede resolver
const CATEGORIZED = { summary: '100497 Alta - Lentitud en packing', categorization: { product: ['AYS PL', 'ECOM ZARA', ''], productName: 'GESTION', operational: 'DATOS MAESTROS' } };
const ANA = { assignee: 'ANA LOPEZ GARCIA', category: 'ECOM', worklog: NOTES, ...CATEGORIZED };
const RES = [...ISSUES, issue('INC4', { ...ANA, status: 'IN_PROGRESS' }), issue('INC5', { ...ANA, status: 'RESOLVED' }), issue('INC6', { ...ANA, worklog: NOTES.slice(0, -1) })];
const SEND = { note: 'Se relanza', what: 'Se paró', how: 'Se relanzó', prevent: 'Corrección pedida', lang: 'es' };
const b64 = Buffer.from('hola').toString('base64');

test('borrador de Resolver: guardar, adjuntar y quitar el adjunto, siempre el mío; se borra al confirmar', async () => {
  const { call } = setup([], { issues: RES });
  assert.deepEqual((await call('GET', ['INC4', 'resolve'])).body.draft, null);
  assert.deepEqual((await call('PUT', ['INC4', 'draft'], { note: 'n', what: 'w', lang: 'en', extra: 'x' })).body, { at: 'at' });
  assert.deepEqual((await call('GET', ['INC4', 'resolve'])).body.draft, { note: 'n', what: 'w', how: '', prevent: '', lang: 'en', step: 1 });
  const up = await call('PUT', ['INC4', 'draft', 'file'], { name: 'cola.png', type: 'image/png', data: b64 });
  assert.deepEqual(up.body, { at: 'at', image: { n: 1, name: 'cola.png', type: 'image/png', size: 4 } });
  assert.equal((await call('PUT', ['INC4', 'draft', 'file'], { name: 'x.png' })).status, 400);
  assert.equal((await call('PUT', ['INC4', 'draft', 'file'], { name: 'x.txt', type: 'text/plain', data: b64 })).status, 400);   // solo imágenes
  assert.deepEqual((await call('GET', ['INC4', 'resolve'])).body.draft.images.map((im) => im.name), ['cola.png']);
  assert.deepEqual((await call('GET', ['INC4', 'draft', 'file', '1'])).body, { name: 'cola.png', type: 'image/png', data: b64 });
  assert.equal((await call('GET', ['INC4', 'draft', 'file', '2'])).status, 404);
  assert.equal((await call('GET', ['INC4', 'draft', 'file', 'x'])).status, 404);
  assert.equal((await call('DELETE', ['INC4', 'draft', 'file'])).status, 404);   // quitar es con número
  await call('DELETE', ['INC4', 'draft', 'file', '1']);
  assert.deepEqual((await call('GET', ['INC4', 'resolve'])).body.draft.images, []);
  assert.equal((await call('DELETE', ['INC4', 'draft'])).status, 404);   // no hay «descartar»: el borrador sigue
  assert.equal((await call('GET', ['INC4', 'resolve'])).body.draft.note, 'n');
  assert.equal((await call('GET', ['../x', 'resolve'])).status, 404);
  assert.equal((await call('GET', ['INC4', 'draft'])).status, 404);   // el borrador se lee al abrir Resolver
});

test('borrador de Resolver: como mucho MAX_IMAGES imágenes; la siguiente, 400 y no entra', async () => {
  const { call, store } = setup([], { issues: RES });
  for (let i = 1; i <= MAX_IMAGES; i++) {
    assert.equal((await call('PUT', ['INC4', 'draft', 'file'], { name: `${i}.png`, type: 'image/png', data: b64 })).body.image.n, i);
  }
  const over = await call('PUT', ['INC4', 'draft', 'file'], { name: 'otra.png', type: 'image/png', data: b64 });
  assert.equal(over.status, 400);
  assert.deepEqual(over.body, { error: `Como mucho ${MAX_IMAGES} imágenes por resolución.` });
  assert.equal(store.get('u-ana/INC4').images.length, MAX_IMAGES);
  await call('DELETE', ['INC4', 'draft', 'file', '1']);   // al quitar una vuelve a caber otra
  assert.equal((await call('PUT', ['INC4', 'draft', 'file'], { name: 'otra.png', type: 'image/png', data: b64 })).status, 200);
});

test('borrador de Resolver: el paso llega del formulario como texto y vuelve al abrir, para retomarlo ahí', async () => {
  const { call } = setup([], { issues: RES });
  await call('PUT', ['INC4', 'draft'], { note: 'n', what: 'w', how: 'h', prevent: 'p', lang: 'es', step: '3' });
  assert.equal((await call('GET', ['INC4', 'resolve'])).body.draft.step, 3);
  assert.equal((await call('PUT', ['INC4', 'draft'], { note: 'n', step: '9' })).status, 400);
});

test('abrir Resolver: lo que hay en Remedy y lo que falta lo calcula el bridge (sin categoría de cierre: la categorización es la de la incidencia)', async () => {
  const { call } = setup([], { issues: RES });
  const { check, categories } = (await call('GET', ['INC4', 'resolve'])).body;
  assert.deepEqual(check.missing, []);
  assert.equal(check.draft.what.value, 'hecho');
  assert.equal(categories, undefined);
  assert.deepEqual((await call('GET', ['INC6', 'resolve'])).body.check.missing, ['Diagnóstico']);
});

test('Resolver y su borrador, solo en una incidencia de la foto, mía y abierta: lo forzado no entra', async () => {
  const { call } = setup([], { issues: RES });
  for (const [method, path, body] of [['GET', ['IDX', 'resolve']], ['POST', ['IDX', 'resolve'], SEND], ['PUT', ['IDX', 'draft'], SEND], ['PUT', ['IDX', 'draft', 'file'], { name: 'a.png', type: 'image/png', data: b64 }]]) {
    for (const [id, status, error] of [['INC999', 404, 'Esa incidencia ya no está en la foto.'], ['INC1', 403, 'Solo puedes resolver tus incidencias.'], ['INC5', 409, 'Esta incidencia ya está resuelta o cerrada.']]) {
      const r = await call(method, path.map((x) => (x === 'IDX' ? id : x)), body);
      assert.deepEqual([method, path.at(-1), id, r.status, r.body.error], [method, path.at(-1), id, status, error]);
    }
  }
  // cogida en SIA por mí, aunque en Remedy no lleve mi nombre: sí
  assert.equal((await setup([{ issue_id: 'INC1', user_id: 'u-ana', user_name: 'Ana López' }], { issues: RES }).call('PUT', ['INC1', 'draft'], SEND)).status, 200);
  // cogida por otra persona: no
  assert.equal((await setup([{ issue_id: 'INC1', user_id: 'u-luis', user_name: 'Luis' }], { issues: RES }).call('PUT', ['INC1', 'draft'], SEND)).status, 403);
});

test('confirmar Resolver: lo comprueba todo otra vez y, si cumple, borra el borrador', async () => {
  const { call } = setup([], { issues: RES });
  await call('PUT', ['INC4', 'draft'], SEND);
  // saltándose los pasos en devtools: sin diagnóstico, con un campo vacío, con datos que no son texto
  assert.deepEqual([(await call('POST', ['INC6', 'resolve'], SEND)).status], [409]);
  const empty = await call('POST', ['INC4', 'resolve'], { ...SEND, how: '  ' });
  assert.deepEqual([empty.status, empty.body.error], [400, 'Falta: ¿Cómo se ha resuelto?']);
  assert.equal((await call('POST', ['INC4', 'resolve'], { ...SEND, what: ['x'] })).status, 400);
  assert.equal((await call('POST', ['INC4', 'resolve'], { ...SEND, lang: 'xx' })).status, 400);
  assert.equal((await call('POST', ['INC4', 'resolve'], 'texto')).status, 400);
  assert.notEqual((await call('GET', ['INC4', 'resolve'])).body.draft, null);   // nada de eso borra el borrador
  assert.deepEqual((await call('POST', ['INC4', 'resolve'], SEND)).body, { ok: true, sent: true, note: true, resolved: true });
  assert.equal((await call('GET', ['INC4', 'resolve'])).body.draft, null);
});

// Escalar: INC10 (crítica) sin mayor incidente; INC7, crítica y con él; INC5, Resuelta (por la causa raíz);
// INC3, Pendiente; INC6 sin [DIAGNOSTICO], que no se pide.
const MAJOR = { at: '2026-10-28 10:40', who: 'ANA', text: '[MAJOR INCIDENT] No' };
const ESC_ISSUES = [...RES, issue('INC7', { ...ANA, priority: 'CRITICAL', worklog: [...NOTES, MAJOR] }), issue('INC8', { ...ANA, priority: 'LOW', worklog: NOTES.slice(0, -1) }), issue('INC10', { ...ANA, priority: 'CRITICAL' }), issue('INC9', { ...ANA, status: 'RESOLVED', worklog: [...NOTES, MAJOR] })];
const ESC = { mode: 'escalate', dest: 'sisupac', reason: 'Timeouts', step: '4' };

test('abrir Escalar: las notas que pide y las que faltan; el borrador va y vuelve, y se borra al escalar', async () => {
  const { call } = setup([], { issues: ESC_ISSUES });
  assert.deepEqual((await call('GET', ['INC10', 'escalate'])).body.check.missing, ['¿Es mayor incidente?']);
  assert.deepEqual((await call('GET', ['INC4', 'escalate'])).body.check.missing, []);   // alta: ya no lo pide
  assert.deepEqual((await call('GET', ['INC8', 'escalate'])).body.check.missing, []);   // baja y sin diagnóstico: vale
  assert.equal((await call('GET', ['INC8', 'escalate'])).body.check.analysis.text, 'hecho');
  assert.equal((await call('POST', ['INC10', 'escalate'], ESC)).status, 409);
  assert.deepEqual((await call('PUT', ['INC7', 'escalate', 'draft'], ESC)).body, { at: 'at' });
  assert.deepEqual((await call('GET', ['INC7', 'escalate'])).body.draft, { mode: 'escalate', dest: 'sisupac', destOther: '', linked: '', linkedOther: '', reason: 'Timeouts', jiraPriority: '', sent: '', mins: '', comment: '', target: '', jiraFound: '', level: '', step: 4 });
  assert.equal((await call('GET', ['INC7', 'resolve'])).body.draft, null);   // el de Resolver es otro
  assert.equal((await call('PUT', ['INC7', 'escalate', 'draft'], { step: '9' })).status, 400);
  assert.equal((await call('POST', ['INC7', 'escalate'], { ...ESC, reason: ' ' })).status, 400);
  assert.deepEqual((await call('POST', ['INC7', 'escalate'], ESC)).body, { ok: true, sent: false, note: true, notified: true, background: 'added' });
  assert.equal((await call('GET', ['INC7', 'escalate'])).body.draft, null);
  assert.deepEqual((await call('POST', ['INC9', 'escalate'], ESC)).body, { ok: true, sent: false, note: true, notified: false, background: 'added' });   // Resuelta: por la causa raíz
});

test('Escalar y su borrador, solo en una issue mía que no espere ya a un tercero', async () => {
  const { call } = setup([], { issues: ESC_ISSUES });
  for (const [method, path] of [['GET', ['IDX', 'escalate']], ['POST', ['IDX', 'escalate']], ['PUT', ['IDX', 'escalate', 'draft']]]) {
    for (const [id, status] of [['INC999', 404], ['INC1', 403]]) {
      assert.equal((await call(method, path.map((x) => (x === 'IDX' ? id : x)), ESC)).status, status);
    }
  }
  const pending = setup([], { issues: [...ESC_ISSUES.filter((i) => i.id !== 'INC3'), issue('INC3', { ...ANA, status: 'PENDING' })] });
  assert.deepEqual([(await pending.call('GET', ['INC3', 'escalate'])).status, (await pending.call('GET', ['INC3', 'escalate'])).body.error], [409, 'Esta issue ya espera a un tercero o está cerrada.']);
});


test('sin la BBDD de borradores, Resolver sigue: se abre sin borrador, se confirma y guardar da 503', async () => {
  const failing = { get: () => { throw new Error('disk'); }, setText: () => { throw new Error('disk'); }, addImage: () => { throw new Error('disk'); }, getImage: () => { throw new Error('disk'); }, dropImage: () => { throw new Error('disk'); }, drop: () => { throw new Error('disk'); } };
  for (const broken of [null, failing]) {
    const { call } = setup([], { issues: RES, broken });
    assert.equal((await call('GET', ['INC4', 'resolve'])).body.draft, null);
    const put = await call('PUT', ['INC4', 'draft'], SEND);
    assert.equal(put.status, 503);
    assert.match(put.body.error, /BBDD local de borradores/);
    assert.deepEqual((await call('POST', ['INC4', 'resolve'], SEND)).body, { ok: true, sent: true, note: true, resolved: true });
  }
});

test('quitar una imagen pasa la misma comprobación y no crea un borrador vacío', async () => {
  const { call, store } = setup([], { issues: RES });
  assert.equal((await call('DELETE', ['INC999', 'draft', 'file', '1'])).status, 404);
  assert.equal((await call('DELETE', ['INC1', 'draft', 'file', '1'])).status, 403);
  assert.equal((await call('DELETE', ['INC5', 'draft', 'file', '1'])).status, 409);
  assert.equal(store.size, 0);
});

test('POST /next: con el tope de en curso no coge otra (409) y la mesa lo dice', async () => {
  const mine = Array.from({ length: 5 }, (_, i) => issue(`M${i}`, { assignee: 'ANA LOPEZ GARCIA', status: 'IN_PROGRESS' }));
  const { call, calls } = setup([], { issues: [...ISSUES, ...mine] });
  const desk = await call('GET', []);
  assert.equal(desk.body.canTake, false);
  assert.equal(desk.body.maxDoing, 5);
  const r = await call('POST', ['next'], {});
  assert.equal(r.status, 409);
  assert.ok(!calls.some(([fn]) => fn === 'platform_claim_next_issue'));
});

test('POST /next: la que se lleva pasa en Remedy a su nombre, aún Asignada', async () => {
  const { call, writes } = setup();
  assert.deepEqual((await call('POST', ['next'], {})).body, { id: 'INC2' });
  assert.deepEqual(writes, [['INC2', { Assignee: 'Ana López' }]]);
});

test('POST /next: si Remedy no lo acepta, vuelve a la cola y llega su motivo', async () => {
  const { call, calls, writes } = setup([], { remedyFails: 'Remedy dice que no tienes permiso' });
  const r = await call('POST', ['next'], {});
  assert.equal(r.status, 400);
  assert.match(r.body.error, /No se ha podido coger INC2: Remedy dice que no tienes permiso/);
  assert.deepEqual(calls.at(-1), ['platform_release_issue', { p_issue: 'INC2' }]);
  assert.deepEqual(writes, []);
});

test('POST /:id/take: quitársela a un compañero cambia solo el asignado en Remedy; si falla, sigue siendo mía y se dice', async () => {
  const { call, writes } = setup([], { issues: [...ISSUES, issue('INC4', { assignee: 'Luis Pérez', status: 'IN_PROGRESS' })] });
  await call('POST', ['INC4', 'take']);
  await call('POST', ['INC1', 'take']);
  await call('POST', ['INC3', 'take']);   // ya a mi nombre y Pendiente: nada que cambiar
  assert.deepEqual(writes, [['INC4', { Assignee: 'Ana López' }], ['INC1', { Assignee: 'Ana López' }]]);
  const failing = setup([], { remedyFails: 'caído' });
  const r = await failing.call('POST', ['INC1', 'take']);
  assert.equal(r.status, 400);
  assert.match(r.body.error, /INC1 ya es tuya en SIA, pero Remedy no la ha cambiado: caído/);
  assert.equal(failing.calls.filter(([fn]) => fn === 'platform_take_issue').length, 1);
});

// Las notas del método escritas en el Seguimiento de SIA cuentan como las de Remedy
const teamNote = (tag, o = {}) => ({ id: tag, author_id: 'u-ana', author_name: 'Ana López', kind: 'note', body: 'hecho en SIA', visibility: 'internal', tag, created_at: '2026-10-28T11:00:00Z', edited_at: null, ...o });

test('abrir Escalar: las notas del método escritas en SIA cuentan; las privadas y las que no llevan etiqueta, no', async () => {
  const bare = issue('INC7', { assignee: 'ANA LOPEZ GARCIA', status: 'IN_PROGRESS', worklog: [] });
  const tags = ['SITUACION INICIAL', 'RECURRENCIA', 'ANTECEDENTES'];
  const { call } = setup([], { issues: [bare], teamNotes: [
    ...tags.map((t) => teamNote(t)), teamNote('ANALISIS', { visibility: 'private' }), teamNote(null, { body: '[ANALISIS] sin etiqueta' }),
  ] });
  const { check } = (await call('GET', ['INC7', 'escalate'])).body;
  assert.deepEqual(check.missing, ['Análisis']);
  assert.equal(check.background.text, 'hecho en SIA');
  const done = setup([], { issues: [bare], teamNotes: [...tags, 'ANALISIS'].map((t) => teamNote(t)) });
  assert.deepEqual((await done.call('GET', ['INC7', 'escalate'])).body.check.missing, []);
});

test('abrir Resolver: el diagnóstico escrito en SIA completa lo que falta en Remedy', async () => {
  const { call } = setup([], { issues: RES, teamNotes: [teamNote('DIAGNOSTICO')] });
  assert.deepEqual((await call('GET', ['INC6', 'resolve'])).body.check.missing, []);
});

test('POST /:id/notes: la interna y la pública van también a Remedy, con su etiqueta; la privada, no', async () => {
  const { call, writes } = setup();
  await call('POST', ['INC1', 'notes'], { body: 'Mirado el log.', tag: 'ANALISIS' });
  await call('POST', ['INC1', 'notes'], { body: 'Os escribimos.', visibility: 'public' });
  assert.deepEqual((await call('POST', ['INC1', 'notes'], { body: 'Para mí.', visibility: 'private', tag: 'DIAGNOSTICO' })).body, { id: 9, remedy: false });
  assert.deepEqual(writes, [
    ['nota', 'INC1', { 'Detailed Description': '[ANALISIS] Mirado el log.', 'View Access': 'Internal' }],
    ['nota', 'INC1', { 'Detailed Description': 'Os escribimos.', 'View Access': 'Public' }],
  ]);
});

test('POST /:id/notes: si Remedy no la acepta, queda en SIA y se avisa, sin error', async () => {
  const { call, calls } = setup([], { remedyFails: 'Remedy dice que no tienes permiso' });
  const r = await call('POST', ['INC1', 'notes'], { body: 'Mirado.', tag: 'ANALISIS' });
  assert.equal(r.status, 200);
  assert.deepEqual(r.body, { id: 9, remedy: false, warning: 'Nota guardada en SIA, pero no en Remedy: Remedy dice que no tienes permiso' });
  assert.equal(calls.filter(([fn]) => fn === 'platform_add_issue_note').length, 1);
});

test('POST /:id/notes: la de situación inicial (interna o pública) pasa a En curso una Asignada; las demás, no', async () => {
  const mine = issue('INC9', { assignee: 'Ana López' });
  const { call, writes } = setup([], { issues: [...ISSUES, mine] });
  await call('POST', ['INC9', 'notes'], { body: 'Mirado.', tag: 'ANALISIS' });
  await call('POST', ['INC9', 'notes'], { body: 'Para mí.', visibility: 'private', tag: 'SITUACION INICIAL' });
  assert.deepEqual(writes.filter(([k]) => k !== 'nota'), [], 'ni otra etiqueta ni una privada');
  assert.equal((await call('POST', ['INC9', 'notes'], { body: 'No imprime.', tag: 'SITUACION INICIAL' })).body.started, true);
  assert.deepEqual(writes.at(-1), ['INC9', { Status: 'In Progress' }]);
  await call('POST', ['INC3', 'notes'], { body: 'Sigue.', tag: 'SITUACION INICIAL' });   // Pendiente: sigue igual
  assert.deepEqual(writes.at(-1)[0], 'nota');
});

test('POST /:id/notes: la situación inicial de una sin responsable en Remedy la pasa antes a mi nombre, en dos pasos', async () => {
  const { call, writes } = setup();
  await call('POST', ['INC1', 'notes'], { body: 'No imprime.', tag: 'SITUACION INICIAL' });
  assert.deepEqual(writes.filter(([k]) => k !== 'nota'), [['INC1', { Assignee: 'Ana López' }], ['INC1', { Status: 'In Progress' }]]);
});

test('GET /:id/categorization: el título tras la base del resumen, los catálogos y si es editable (de mi mesa)', async () => {
  const issues = [...ISSUES, issue('INC9', { assignee: 'Ana López', summary: '100297 Alta ECOM CADENAS BR 287 - Fallo PDA', serviceType: 'User Service Restoration' })];
  const { call } = setup([], { issues });
  const { body } = await call('GET', ['INC9', 'categorization']);
  assert.deepEqual(body, { title: 'Fallo PDA', base: '100297 Alta ECOM CADENAS BR 287', titleMax: 66, serviceType: 'User Service Restoration', editable: true, bug: false, catalog: INCIDENT_CATALOGS });
  assert.equal((await call('GET', ['INC1', 'categorization'])).body.editable, false, 'de nadie: se ve, no se edita');
  assert.equal((await setup([], { issues, catalogs: null }).call('GET', ['INC9', 'categorization'])).status, 409, 'sin Remedy');
});

test('PUT /:id/categorization: todo cubierto va a Remedy; lo que falta, de otra persona o sin Remedy, no', async () => {
  const issues = [...ISSUES, issue('INC9', { assignee: 'Ana López', summary: '100297 Alta ECOM CADENAS BR 287' })];
  const { call, writes } = setup([], { issues });
  const body = { title: 'Fallo PDA', product: ['AYS BR', 'ECOM CADENAS', 'PACKING', '453-GESTIÓN'], operational: ['DATOS MAESTROS'] };
  assert.deepEqual((await call('PUT', ['INC9', 'categorization'], body)).body, { ok: true });
  assert.equal(writes.at(-1)[1].Description, '100297 Alta ECOM CADENAS BR 287 - Fallo PDA');
  assert.equal(writes.at(-1)[1]['Product Name'], '453-GESTIÓN');
  const missing = await call('PUT', ['INC9', 'categorization'], { ...body, operational: [''] });
  assert.deepEqual([missing.status, missing.body.error], [400, 'Falta por cubrir: Categoría operacional.']);
  assert.equal((await call('PUT', ['INC1', 'categorization'], body)).status, 403);
  assert.equal((await setup([], { issues, catalogs: null }).call('PUT', ['INC9', 'categorization'], body)).status, 409);
  assert.equal(writes.length, 1);
});

test('BUG DEL SISTEMA no se elige a mano; ya puesta al escalar (con ITD y su ticket), no se cambia; sin ellos, hay que cambiarla', async () => {
  const categorization = (operational) => ({ product: ['AYS PL', 'ECOM ZARA', ''], productName: 'GESTION', operational });
  const issues = [...ISSUES,
    issue('INC7', { assignee: 'Ana López', summary: '100297 Alta - x', serviceType: 'User Service Restoration', categorization: categorization('DATOS MAESTROS') }),
    issue('INC8', { assignee: 'Ana López', summary: '100297 Alta - x', serviceType: 'User Service Restoration', vendorTicket: 'ERA-1', tags: 'SIGLO_TIP_SOL=1;ITD', categorization: categorization('BUG DEL SISTEMA') }),
    issue('INC6', { assignee: 'Ana López', summary: '100297 Alta - x', serviceType: 'User Service Restoration', vendorTicket: 'ERA-1', tags: 'SIGLO_TIP_SOL=1', categorization: categorization('BUG DEL SISTEMA') }),
    issue('INC9', { assignee: 'Ana López', summary: '100297 Alta - x', serviceType: 'User Service Restoration', vendorTicket: '', categorization: categorization('BUG DEL SISTEMA') })];
  const { call, writes } = setup([], { issues });
  const put = (id, operational) => call('PUT', [id, 'categorization'], { title: 'x', product: ['AYS PL', 'ECOM ZARA', '', 'GESTION'], operational: [operational] });
  const manual = await put('INC7', 'BUG DEL SISTEMA');
  assert.deepEqual([manual.status, manual.body.error], [400, 'BUG DEL SISTEMA no se elige a mano: la pone SIA al escalar a un N3 o al unirla a un escalado de un N3 (con la etiqueta ITD).']);
  const fixed = await call('GET', ['INC8', 'categorization']);
  assert.deepEqual([fixed.body.bug, fixed.body.catalog.operational], [true, [['BUG DEL SISTEMA']]], 'escalada: solo la suya, bloqueada');
  assert.equal((await put('INC8', 'DATOS MAESTROS')).body.error, 'Es un bug escalado (BUG DEL SISTEMA): su categoría operacional no se cambia a mano.');
  assert.equal((await put('INC8', 'BUG DEL SISTEMA')).status, 200, 'retocar lo demás, sí');
  assert.deepEqual((await call('GET', ['INC9', 'categorization'])).body.catalog.operational, [['DATOS MAESTROS']], 'sin ticket no es un bug válido');
  assert.equal((await put('INC9', 'DATOS MAESTROS')).status, 200);
  assert.deepEqual((await call('GET', ['INC6', 'categorization'])).body.bug, false, 'con ticket pero sin la etiqueta ITD, tampoco');
  assert.equal(writes.length, 2);
});

test('PUT /:id/categorization: en un ticket de incidencia, una categoría de petición no vale', async () => {
  const issues = [...ISSUES, issue('INC9', { assignee: 'Ana López', summary: '100297 Alta ECOM CADENAS BR 287', serviceType: 'User Service Restoration' })];
  const { call, writes } = setup([], { issues });
  const r = await call('PUT', ['INC9', 'categorization'], { title: '', product: ['AYS PL', 'ECOM ZARA', '', 'GESTION'], operational: ['USUARIOS'] });
  assert.deepEqual([r.status, r.body.error], [400, 'Falta por cubrir: Categoría operacional.']);
  assert.equal(writes.length, 0);
});

test('POST /:id/notes: incidente mayor o servicio restablecido en una que no es crítica se rechaza y no se guarda', async () => {
  const crit = issue('INC8', { priority: 'CRITICAL' });
  const { call, calls, writes } = setup([], { issues: [...ISSUES, crit] });
  const r = await call('POST', ['INC1', 'notes'], { body: 'Restablecido.', tag: 'SERVREST' });
  assert.deepEqual([r.status, r.body.error], [400, 'Las notas de incidente mayor y de servicio restablecido son solo de una incidencia crítica.']);
  assert.equal(calls.filter(([fn]) => fn === 'platform_add_issue_note').length, 0);
  assert.equal(writes.length, 0);
  assert.equal((await call('POST', ['INC8', 'notes'], { body: 'Es mayor.', tag: 'MAJOR INCIDENT' })).status, 200);
});

// Recurrencia: INC10 es mía (del centro 100) y nació después de INC1, de nadie; INC11, hija de INC1
const REC = [...ISSUES, issue('INC10', { assignee: 'Ana López', reported: '2026-10-05 10:00' }), issue('INC11', { reported: '2026-10-02 10:00', parent: 'INC1' })];

test('GET /:id: la pestaña Recurrencia, con las candidatas del mismo centro y si se enlaza desde aquí', async () => {
  const { body } = await setup([], { issues: REC }).call('GET', ['INC10']);
  assert.equal(body.sameCenter, undefined, 'Relacionadas ya no está');
  assert.deepEqual([body.recurrence.filters, body.recurrence.editable], [{ center: '100', module: '', q: '' }, true]);
  assert.deepEqual(body.recurrence.candidates.map((c) => [c.id, c.root]), [['INC1', 'INC1'], ['INC2', 'INC2'], ['INC3', 'INC3'], ['INC11', 'INC1']]);
  assert.equal((await setup([], { issues: REC }).call('GET', ['INC1'])).body.recurrence.editable, false, 'de nadie');
});

test('POST /:id/recurrence/plan: grupo nuevo, con la padre por prioridad y antigüedad, para confirmarlo; no escribe nada', async () => {
  const issues = [...REC, issue('INC12', { priority: 'CRITICAL', reported: '2026-10-09 10:00' }), issue('INC13', { priority: 'LOW', reported: '2026-09-01 10:00' })];
  const { call, links, calls } = setup([], { issues });
  const { body } = await call('POST', ['INC10', 'recurrence', 'plan'], { to: ['INC12', 'INC13'] });
  assert.deepEqual([body.kind, body.parent, body.defaultParent, body.links], ['new', 'INC12', 'INC12', [['INC10', 'INC12'], ['INC13', 'INC12']]]);
  assert.deepEqual(body.members.map((m) => [m.id, m.priority]), [['INC10', 'HIGH'], ['INC12', 'CRITICAL'], ['INC13', 'LOW']]);
  assert.equal(links.length + calls.filter(([fn]) => fn === 'platform_add_issue_note').length, 0);
});

test('POST /:id/recurrence/plan: si una ya tiene relaciones en Remedy, se une a su grupo', async () => {
  const { body } = await setup([], { issues: REC }).call('POST', ['INC10', 'recurrence', 'plan'], { to: ['INC11'] });
  assert.deepEqual([body.kind, body.parent, body.links], ['join', 'INC1', [['INC10', 'INC1']]]);
  assert.equal(body.note, 'Recurrencia: se une al grupo de INC1.');
});

test('POST /:id/recurrence: lo confirmado, con la padre elegida, en Remedy y con la nota [RECURRENCIA]', async () => {
  const issues = [...REC, issue('INC12', { priority: 'CRITICAL', reported: '2026-10-09 10:00' })];
  const { call, links, calls, writes } = setup([], { issues });
  const r = await call('POST', ['INC10', 'recurrence'], { to: ['INC12'], parent: 'INC10' });
  assert.deepEqual(r.body, { ok: true, kind: 'new', parent: 'INC10', links: [['INC12', 'INC10']], next: 'search' }, 'después, buscar antecedentes');
  assert.deepEqual(links, [['INC12', 'INC10']]);
  const note = 'Recurrencia: grupo nuevo de 2 incidencias. La padre es INC10 (esta); sus hijas, INC12.';
  assert.deepEqual(calls.find(([fn]) => fn === 'platform_add_issue_note')[1], { p_issue: 'INC10', p_body: note, p_visibility: 'internal', p_tag: 'RECURRENCIA' });
  assert.deepEqual(writes.at(-1), ['nota', 'INC10', { 'Detailed Description': `[RECURRENCIA] ${note}`, 'View Access': 'Internal' }]);
});

test('POST /:id/recurrence: sin elegir, de otra persona, fuera de la foto, sin Remedy, con una padre que no vale o si Remedy no lo acepta, no', async () => {
  const s = setup([], { issues: REC });
  for (const to of [undefined, [], 'INC1', [1]]) assert.equal((await s.call('POST', ['INC10', 'recurrence'], { to })).status, 400, String(to));
  assert.equal((await s.call('POST', ['INC10', 'recurrence'], { to: ['INC10'] })).status, 400, 'consigo misma');
  assert.equal((await s.call('POST', ['INC1', 'recurrence'], { to: ['INC2'] })).status, 403);
  const gone = await s.call('POST', ['INC10', 'recurrence'], { to: ['INC1', 'INC99'] });
  assert.deepEqual([gone.status, gone.body.error], [409, 'Ya no están en la foto: INC99.']);
  const wrongParent = await s.call('POST', ['INC10', 'recurrence'], { to: ['INC11'], parent: 'INC10' });
  assert.deepEqual([wrongParent.status, wrongParent.body.error], [409, 'El grupo ya tiene padre: INC1.']);
  assert.equal(s.links.length, 0);
  const off = await setup([], { issues: REC, linkable: false }).call('POST', ['INC10', 'recurrence', 'plan'], { to: ['INC1'] });
  assert.deepEqual([off.status, /van en Remedy/.test(off.body.error)], [409, true]);
  const refused = setup([], { issues: REC, remedyFails: 'Remedy: no' });
  const r = await refused.call('POST', ['INC10', 'recurrence'], { to: ['INC2'] });
  assert.equal(r.status, 400);
  assert.match(r.body.error, /^No se pudo relacionar INC\d+ con INC\d+: Remedy: no$/);
  assert.equal(refused.calls.filter(([fn]) => fn === 'platform_add_issue_note').length, 0, 'sin relación, sin nota');
});

test('GET /:id/recurrence: por defecto, los filtros del método; con centro y módulo, los pedidos (vacío: todos)', async () => {
  const issues = [...REC, issue('INC13', { center: '200' })];
  const { call } = setup([], { issues });
  const byDefault = (await call('GET', ['INC10', 'recurrence'])).body;
  assert.deepEqual([byDefault.filters, byDefault.editable], [{ center: '100', module: '', q: '' }, true]);
  assert.deepEqual(byDefault.options.center.map((c) => c.code).sort(), ['100', '200']);
  const other = (await call('GET', ['INC10', 'recurrence'], undefined, 'center=200&module=')).body;
  assert.deepEqual([other.filters, other.candidates.map((c) => c.id), other.method], [{ center: '200', module: '', q: '' }, ['INC13'], { center: '100', module: '', q: '' }]);
  const words = (await call('GET', ['INC10', 'recurrence'], undefined, 'center=&module=&q=INC13')).body;
  assert.deepEqual([words.filters.q, words.candidates.map((c) => c.id)], ['INC13', ['INC13']]);
  assert.equal((await call('GET', ['INC10', 'recurrence'], undefined, 'center=&module=')).body.candidates.length, 5, 'todos');
  assert.equal((await call('GET', ['INC99', 'recurrence'])).status, 404);
});

test('POST /:id/notes: las notas de recurrencia y antecedentes no se escriben a mano', async () => {
  const { call, calls } = setup();
  const r = await call('POST', ['INC1', 'notes'], { body: 'No hay otras', tag: 'RECURRENCIA' });
  assert.deepEqual([r.status, /La nota de recurrencia la deja la pestaña Relaciones/.test(r.body.error)], [400, true]);
  const bg = await call('POST', ['INC1', 'notes'], { body: 'Ninguno', tag: 'ANTECEDENTES' });
  assert.deepEqual([bg.status, /La nota de antecedentes la deja la pestaña Relaciones/.test(bg.body.error)], [400, true]);
  assert.equal(calls.filter(([fn]) => fn === 'platform_add_issue_note').length, 0);
});

test('POST /:id/recurrence/none: la nota de sin recurrencia la escribe el bridge; ya relacionada o de otra persona, no', async () => {
  const { call, calls } = setup([], { issues: REC });
  assert.equal((await call('POST', ['INC10', 'recurrence', 'none'])).status, 200);
  assert.deepEqual(calls.find(([fn]) => fn === 'platform_add_issue_note')[1],
    { p_issue: 'INC10', p_body: 'Sin recurrencia: no hay otras incidencias abiertas del mismo problema en el centro 100.', p_visibility: 'internal', p_tag: 'RECURRENCIA' });
  const linked = setup([], { issues: [...REC, issue('INC14', { assignee: 'Ana López', parent: 'INC1' })] });
  assert.equal((await linked.call('POST', ['INC14', 'recurrence', 'none'])).status, 409);
  assert.equal((await call('POST', ['INC1', 'recurrence', 'none'])).status, 403);
});

// Antecedentes: INC10 es mía y del centro 100; las resueltas del periodo vienen de Remedy (done)
const DONE_POOL = [issue('INC20', { status: 'RESOLVED', resolved: '2026-09-20 10:00' }), issue('INC21', { status: 'CLOSED', resolved: '2026-09-25 10:00', center: '200' })];
const WITH_RECURRENCE = [teamNote('RECURRENCIA')];

test('GET /:id: la pestaña Relaciones dice qué pasos del método están hechos y los antecedentes de su grupo', async () => {
  const solved = issue('INC15', { status: 'RESOLVED', parent: 'INC1' });
  const { body } = await setup([], { issues: [...REC, solved], teamNotes: WITH_RECURRENCE }).call('GET', ['INC11']);
  assert.deepEqual(body.recurrence.steps, { recurrence: true, background: false }, 'relacionada: la recurrencia, hecha');
  assert.deepEqual(body.recurrence.background.found.map((n) => n.id), ['INC15'], 'en su grupo, una resuelta');
  const fresh = (await setup([], { issues: REC }).call('GET', ['INC10'])).body.recurrence;
  assert.deepEqual([fresh.steps, fresh.background.found, fresh.background.periods], [{ recurrence: false, background: false }, [], [7, 30, 90]]);
  const noted = (await setup([], { issues: REC, teamNotes: [teamNote('RECURRENCIA'), teamNote('ANTECEDENTES', { body: 'Ninguno' })] }).call('GET', ['INC10'])).body.recurrence;
  assert.deepEqual([noted.steps, noted.background.note], [{ recurrence: true, background: true }, 'Ninguno']);
});

test('GET /:id/background: las resueltas y cerradas del periodo con los filtros del método; sin Remedy, 409', async () => {
  const { body } = await setup([], { issues: REC, done: DONE_POOL }).call('GET', ['INC10', 'background'], undefined, 'days=30');
  assert.deepEqual([body.days, body.filters, body.candidates.map((c) => c.id), body.editable], [30, { center: '100', module: '', q: '' }, ['INC20'], true]);
  assert.deepEqual(body.group, { parent: null, found: [] }, 'sin grupo, nada que registrar');
  const all = (await setup([], { issues: REC, done: DONE_POOL }).call('GET', ['INC10', 'background'], undefined, 'center=&module=')).body;
  assert.deepEqual([all.days, all.candidates.map((c) => c.id)], [90, ['INC21', 'INC20']]);
  assert.equal((await setup([], { issues: REC, linkable: false }).call('GET', ['INC10', 'background'])).status, 409);
});

test('antecedentes antes de la recurrencia, no: primero, la recurrencia', async () => {
  const s = setup([], { issues: REC, done: DONE_POOL });
  for (const [path, body] of [[['background', 'plan'], { to: ['INC20'] }], [['background'], { to: ['INC20'] }], [['background', 'none'], {}], [['background', 'register'], {}]]) {
    const r = await s.call('POST', ['INC10', ...path], body);
    assert.deepEqual([r.status, r.body.error], [409, 'Primero, la recurrencia: relaciónala o marca «Sin recurrencia».'], path.join('/'));
  }
});

test('POST /:id/background: el plan y lo confirmado, en Remedy como la recurrencia, con la nota [ANTECEDENTES]', async () => {
  const { call, links, calls, writes } = setup([], { issues: REC, done: DONE_POOL, teamNotes: WITH_RECURRENCE });
  const plan = (await call('POST', ['INC10', 'background', 'plan'], { to: ['INC20'], days: 90 })).body;
  assert.deepEqual([plan.kind, plan.links], ['new', [['INC10', 'INC20']]], 'la padre, la de mayor prioridad y más antigua: aquí, la resuelta');
  assert.equal(plan.note, 'Antecedentes: INC20 (resuelta el 20/09/2026). Relacionados en Remedy en un grupo nuevo, con INC20 de padre.');
  assert.equal(links.length, 0, 'el plan no escribe');
  assert.deepEqual((await call('POST', ['INC10', 'background'], { to: ['INC20'], days: 90 })).body, { ok: true, kind: 'new', parent: 'INC20', links: [['INC10', 'INC20']] });
  assert.deepEqual(links, [['INC10', 'INC20']]);
  assert.deepEqual(calls.filter(([fn]) => fn === 'platform_add_issue_note').at(-1)[1].p_tag, 'ANTECEDENTES');
  assert.match(writes.at(-1)[2]['Detailed Description'], /^\[ANTECEDENTES\] Antecedentes: INC20/);
  const gone = await call('POST', ['INC10', 'background', 'plan'], { to: ['INC1'] });
  assert.deepEqual([gone.status, gone.body.error], [409, 'Ya no están entre las resueltas del periodo: INC1.'], 'una abierta no es un antecedente');
});

test('POST /:id/background/register y /none: la nota [ANTECEDENTES] con los de su grupo, o que no los hay en el periodo', async () => {
  const solved = issue('INC15', { status: 'RESOLVED', resolved: '2026-10-03 10:00', parent: 'INC1' });
  const issues = [...REC.filter((i) => i.id !== 'INC1'), issue('INC1', { children: ['INC11', 'INC15'] }), solved, issue('INC16', { assignee: 'Ana López', parent: 'INC1' })];
  const s = setup([], { issues, teamNotes: WITH_RECURRENCE });
  assert.equal((await s.call('POST', ['INC16', 'background', 'register'])).status, 200);
  assert.equal(s.calls.filter(([fn]) => fn === 'platform_add_issue_note').at(-1)[1].p_body, 'Antecedentes del grupo de INC1: INC15 (resuelta el 03/10/2026).');
  const none = setup([], { issues: REC, teamNotes: WITH_RECURRENCE });
  assert.equal((await none.call('POST', ['INC10', 'background', 'register'])).status, 409, 'sin grupo, nada que registrar');
  assert.equal((await none.call('POST', ['INC10', 'background', 'none'], { days: 7 })).status, 200);
  assert.equal(none.calls.filter(([fn]) => fn === 'platform_add_issue_note').at(-1)[1].p_body, 'Sin antecedentes: no hay incidencias resueltas o cerradas del mismo problema en el centro 100 en la última semana.');
});

test('después de la recurrencia, qué toca: buscar antecedentes, registrar los del grupo o nada si ya están', async () => {
  const s = setup([], { issues: [...REC, issue('INC12', { reported: '2026-10-09 10:00' })] });
  assert.equal((await s.call('POST', ['INC10', 'recurrence', 'none'])).body.next, 'search');
  const withGroup = setup([], { issues: [...REC, issue('INC15', { status: 'RESOLVED', parent: 'INC1' })] });
  assert.equal((await withGroup.call('POST', ['INC10', 'recurrence'], { to: ['INC11'] })).body.next, 'search', 'la foto del fake no sabe la relación nueva: su grupo aún sin resueltas');
  const already = setup([], { issues: REC, teamNotes: [teamNote('ANTECEDENTES')] });
  assert.equal((await already.call('POST', ['INC10', 'recurrence', 'none'])).body.next, null);
});

test('GET /:id/detail: de la foto o, si no está, de Remedy ahora; si no existe, 404', async () => {
  const s = setup([], { issues: REC, done: DONE_POOL });
  assert.equal((await s.call('GET', ['INC1', 'detail'])).body.issue.id, 'INC1');
  assert.equal((await s.call('GET', ['INC20', 'detail'])).body.issue.status, 'RESOLVED', 'una resuelta que la foto no tiene');
  assert.equal((await s.call('GET', ['INC99', 'detail'])).status, 404);
});

test('GET /:id/background: con los antecedentes que ya tiene su grupo, para registrarlos desde la ventana', async () => {
  const solved = issue('INC15', { status: 'RESOLVED', resolved: '2026-10-03 10:00', parent: 'INC1' });
  const issues = [...REC.filter((i) => i.id !== 'INC1'), issue('INC1', { children: ['INC11', 'INC15'] }), solved];
  const { body } = await setup([], { issues, done: DONE_POOL }).call('GET', ['INC11', 'background']);
  assert.deepEqual([body.group.parent, body.group.found.map((c) => [c.id, c.status])], ['INC1', [['INC15', 'RESOLVED']]]);
});

// el escalado de su grupo: INC30 (mía, con las notas) es hija de INC31, que está escalada a dos Jira; INC32 también lleva uno
const GROUP = [...ISSUES,
  issue('INC30', { ...ANA, status: 'IN_PROGRESS', parent: 'INC31', vendorTicket: 'llamado al centro' }),
  issue('INC31', { status: 'PENDING', vendorTicket: 'ITD: SISUPAC-9211; SISUARCH-1130', children: ['INC30', 'INC32', 'INC33'] }),
  issue('INC32', { parent: 'INC31', vendorTicket: 'SISUPAC-9211' }),
  issue('INC33', { ...ANA, worklog: NOTES.slice(0, 3), parent: 'INC31' })];
const fakeJira = (got = []) => ({
  ready: () => true,
  detail: async (key) => (key === 'SISUARCH-1130' ? null : { key, summary: 'Lentitud en packing', status: 'En Cartera', comments: [] }),
  comment: async (key, body) => { got.push([key, body]); return { id: '1' }; },
});
// el mismo, con SISUPAC-9211 ya cerrado (y otro descartado sin fecha)
const closedJira = () => ({ ...fakeJira(), detail: async (key) => (key === 'SISUPAC-9211' ? { key, status: 'Cerrada', done: true, resolved: '2026-12-01 10:00:00', comments: [] }
  : key === 'SISUPAC-9809' ? { key, status: 'Discarded', done: false, resolved: '', comments: [] } : null) });

test('vincular solo a un escalado vivo: en estado final (cerrado, descartado), que no se puede mirar en Jira o una INC acabada, no', async () => {
  const s = setup([], { issues: GROUP, jiraApi: closedJira() });
  const closed = await s.call('POST', ['INC30', 'escalation'], { key: 'SISUPAC-9211' });
  assert.deepEqual([closed.status, closed.body.error], [409, 'SISUPAC-9211 está en un estado final (Cerrada): solo se vincula a un escalado vivo. Si el problema sigue, escala de nuevo.']);
  const detail = await s.call('GET', ['INC30', 'escalation', 'SISUPAC-9211']);
  assert.equal(detail.body.final, true);
  const noJira = await setup([], { issues: GROUP }).call('POST', ['INC30', 'escalation'], { key: 'SISUPAC-9211' });
  assert.deepEqual([noJira.status, /comprobar en Jira que el escalado sigue vivo/.test(noJira.body.error)], [409, true]);
  const LINK = { mode: 'link', linked: 'other', comment: 'x', step: '6' };
  const esc = setup([], { issues: [...ESC_ISSUES, issue('INC000027778368', { status: 'CLOSED' })], jiraApi: closedJira() });
  assert.match((await esc.call('POST', ['INC7', 'escalate'], { ...LINK, linkedOther: 'SISUPAC-9809' })).body.error, /SISUPAC-9809 está en un estado final \(Discarded\)/);
  assert.match((await esc.call('POST', ['INC7', 'escalate'], { ...LINK, linkedOther: 'INC000027778368' })).body.error, /INC000027778368 está en un estado final \(Cerrada\)/);
  assert.match((await esc.call('POST', ['INC7', 'escalate'], { ...LINK, linkedOther: 'INC000099999999' })).body.error, /no existe en Remedy/);
  assert.equal(s.writes.length + esc.writes.length, 0);
});

test('GET /:id: en Relaciones, los Jira de las incidencias de su grupo, de cuáles son y si ya lleva alguno', async () => {
  const { body } = await setup([], { issues: GROUP }).call('GET', ['INC30']);
  assert.deepEqual(body.recurrence.escalations, [
    { key: 'SISUPAC-9211', from: [{ id: 'INC31', status: 'PENDING' }, { id: 'INC32', status: 'ASSIGNED' }], linked: false, jira: null },
    { key: 'SISUARCH-1130', from: [{ id: 'INC31', status: 'PENDING' }], linked: false, jira: null },
  ], 'sin Jira: no se sabe si están vivos');
  // con Jira, su estado: vivo, en estado final o que no existe
  const live = await setup([], { issues: GROUP, jiraApi: closedJira() }).call('GET', ['INC30']);
  assert.deepEqual(live.body.recurrence.escalations.map((e) => [e.key, e.jira]), [
    ['SISUPAC-9211', { key: 'SISUPAC-9211', status: 'Cerrada', final: true }], ['SISUARCH-1130', { missing: true }],
  ]);
  const open = await setup([], { issues: GROUP, jiraApi: fakeJira() }).call('GET', ['INC30']);
  assert.deepEqual(open.body.recurrence.escalations[0].jira, { key: 'SISUPAC-9211', status: 'En Cartera', final: false });
  assert.deepEqual((await setup([], { issues: GROUP }).call('GET', ['INC32'])).body.recurrence.escalations.map((e) => [e.key, e.linked]), [['SISUPAC-9211', true], ['SISUARCH-1130', false]], 'el suyo, ya vinculado');
  assert.deepEqual((await setup([], { issues: REC }).call('GET', ['INC10'])).body.recurrence.escalations, [], 'sin grupo, ninguno');
});

test('GET /:id/escalation/:clave: el detalle del Jira, de cuáles es y si se puede vincular (o qué notas faltan)', async () => {
  const r = await setup([], { issues: GROUP, jiraApi: fakeJira(), jiraUrl: () => 'https://jira/' }).call('GET', ['INC30', 'escalation', 'SISUPAC-9211']);
  assert.deepEqual([r.status, r.body.jira.summary, r.body.escalation.from.length, r.body.editable, r.body.missing, r.body.url, r.body.comments], [200, 'Lentitud en packing', 2, true, [], 'https://jira/browse/SISUPAC-9211', false]);
  const gone = await setup([], { issues: GROUP, jiraApi: fakeJira() }).call('GET', ['INC30', 'escalation', 'SISUARCH-1130']);
  assert.deepEqual([gone.body.jira, gone.body.jiraError], [null, 'SISUARCH-1130 no existe en Jira (o no se puede ver).']);
  const noJira = await setup([], { issues: GROUP }).call('GET', ['INC33', 'escalation', 'SISUPAC-9211']);
  assert.deepEqual([noJira.body.jira, noJira.body.missing], [null, ['Análisis']]);
  assert.equal((await setup([], { issues: GROUP }).call('GET', ['INC30', 'escalation', 'OTRO-1'])).status, 404, 'de fuera del grupo, no');
  assert.equal((await setup([], { issues: GROUP }).call('GET', ['INC31', 'escalation', 'SISUPAC-9211'])).body.editable, false, 'de nadie');
});

test('POST /:id/escalation: vincularla escribe en Remedy (clave delante, Pendiente de proveedor) y la nota [ACTUALIZAR ESCALADO]; en Jira, solo si toca', async () => {
  const comments = [];
  const s = setup([], { issues: GROUP, jiraApi: fakeJira(comments) });
  const r = await s.call('POST', ['INC30', 'escalation'], { key: 'SISUPAC-9211' });
  assert.deepEqual(r.body, { ok: true, key: 'SISUPAC-9211', vendor: 'SISUPAC-9211; llamado al centro', jira: 'skipped', notified: true });
  assert.deepEqual(s.writes[0], ['INC30', { 'Vendor Ticket Number': 'SISUPAC-9211; llamado al centro', Status: 'Pending', Status_Reason: 'Third Party Vendor Action Reqd' }]);
  const note = s.calls.find(([fn]) => fn === 'platform_add_issue_note')[1];
  assert.deepEqual([note.p_tag, note.p_body], ['ACTUALIZAR ESCALADO', 'Vinculada al escalado SISUPAC-9211, el de su grupo de recurrencia (lo llevan INC31, INC32): no se vuelve a escalar.']);
  assert.deepEqual(comments, [], 'sin el Sandbox, nada en Jira');
  const sandbox = setup([], { issues: GROUP, jiraApi: fakeJira(comments), jiraComments: () => true });
  assert.equal((await sandbox.call('POST', ['INC30', 'escalation'], { key: 'SISUPAC-9211' })).body.jira, 'commented');
  assert.match(comments[0][1], /^Se vincula INC30 [(]PL[)]: mismo problema/);
});

test('POST /:id/escalation: sin las notas, de otra persona, fuera del grupo, ya vinculada o si Jira no lo tiene, no', async () => {
  const s = setup([], { issues: GROUP, jiraApi: fakeJira() });
  const notes = await s.call('POST', ['INC33', 'escalation'], { key: 'SISUPAC-9211' });
  assert.deepEqual([notes.status, notes.body.error], [409, 'Para vincularla a un escalado faltan en Remedy: Análisis.']);
  assert.equal((await s.call('POST', ['INC31', 'escalation'], { key: 'SISUPAC-9211' })).status, 403);
  assert.equal((await s.call('POST', ['INC30', 'escalation'], { key: 'OTRO-1' })).status, 409);
  assert.equal((await s.call('POST', ['INC30', 'escalation'], {})).status, 409);
  const missing = await s.call('POST', ['INC30', 'escalation'], { key: 'SISUARCH-1130' });
  assert.deepEqual([missing.status, missing.body.error], [409, 'SISUARCH-1130 no existe en Jira (o no se puede ver): no se vincula.']);
  assert.equal(s.writes.length, 0);
  const mine = [...GROUP.filter((i) => i.id !== 'INC30'), issue('INC30', { ...ANA, status: 'IN_PROGRESS', parent: 'INC31', vendorTicket: 'SISUPAC-9211' })];
  const again = await setup([], { issues: mine }).call('POST', ['INC30', 'escalation'], { key: 'SISUPAC-9211' });
  assert.deepEqual([again.status, again.body.error], [409, 'Ya está vinculada a SISUPAC-9211.']);
});

test('Escalar → Unir: se vincula al ticket elegido (Remedy, la nota [ACTUALIZAR ESCALADO] con el comentario y, con el Sandbox, en Jira)', async () => {
  const comments = [];
  const LINK = { mode: 'link', linked: 'other', linkedOther: 'ITD: sisupac-9211', comment: 'Otra más en el centro 100', step: '6' };
  const s = setup([], { issues: ESC_ISSUES, jiraApi: fakeJira(comments), jiraComments: () => true });
  const r = await s.call('POST', ['INC7', 'escalate'], LINK);
  assert.deepEqual(r.body, { ok: true, key: 'SISUPAC-9211', vendor: 'SISUPAC-9211', jira: 'commented', notified: true, sent: true });
  assert.deepEqual(s.writes[0], ['INC7', { 'Vendor Ticket Number': 'SISUPAC-9211', Status: 'Pending', Status_Reason: 'Third Party Vendor Action Reqd' }]);
  const note = s.calls.find(([fn]) => fn === 'platform_add_issue_note')[1];
  assert.deepEqual([note.p_tag, note.p_body], ['ACTUALIZAR ESCALADO', 'Otra más en el centro 100']);
  assert.deepEqual(comments, [['SISUPAC-9211', 'Otra más en el centro 100']]);
  assert.equal((await s.call('GET', ['INC7', 'escalate'])).body.draft, null, 'sin borrador');
  // resuelta (por la causa raíz): solo el número de proveedor; a una incidencia de Remedy, sin Jira
  const done = setup([], { issues: [...ESC_ISSUES, issue('INC000027778368', { status: 'PENDING' })], jiraApi: fakeJira(comments), jiraComments: () => true });
  const r2 = await done.call('POST', ['INC9', 'escalate'], { ...LINK, linkedOther: 'INC000027778368' });
  assert.deepEqual([r2.body.jira, done.writes[0]], ['skipped', ['INC9', { 'Vendor Ticket Number': 'INC000027778368' }]]);
  assert.equal(comments.length, 1);
});

test('Escalar → Unir: un ticket que no vale, que no existe en Jira o al que ya está unida, no escribe nada', async () => {
  const s = setup([], { issues: ESC_ISSUES, jiraApi: fakeJira() });
  const LINK = { mode: 'link', linked: 'other', comment: 'x', step: '6' };
  assert.equal((await s.call('POST', ['INC7', 'escalate'], { ...LINK, linkedOther: 'A-1 B-2' })).status, 400);
  const gone = await s.call('POST', ['INC7', 'escalate'], { ...LINK, linkedOther: 'SISUARCH-1130' });
  assert.deepEqual([gone.status, gone.body.error], [409, 'SISUARCH-1130 no existe en Jira (o no se puede ver): no se vincula.']);
  const same = setup([], { issues: [...ESC_ISSUES.filter((i) => i.id !== 'INC7'), issue('INC7', { ...ANA, priority: 'CRITICAL', worklog: [...NOTES, MAJOR], vendorTicket: 'ITD: SISUPAC-9211' })] });
  assert.deepEqual((await same.call('POST', ['INC7', 'escalate'], { ...LINK, linkedOther: 'SISUPAC-9211' })).body, { error: 'Ya está unida a SISUPAC-9211.' });
  assert.equal(s.writes.length + same.writes.length, 0);
});

test('vincular pide antes su análisis: si falta, no se vincula ni se escribe nada (se dice que falta)', async () => {
  const view = await setup([], { issues: GROUP, jiraApi: fakeJira() }).call('GET', ['INC33', 'escalation', 'SISUPAC-9211']);
  assert.deepEqual([view.body.analysis, view.body.missing], [{ note: null }, ['Análisis']]);
  const mine = await setup([], { issues: GROUP, jiraApi: fakeJira() }).call('GET', ['INC30', 'escalation', 'SISUPAC-9211']);
  assert.deepEqual(mine.body.analysis.note, { text: 'hecho', at: '2026-10-28 10:00', who: 'ANA' });
  const s = setup([], { issues: GROUP, jiraApi: fakeJira() });
  const r = await s.call('POST', ['INC33', 'escalation'], { key: 'SISUPAC-9211', analysis: 'escrito aquí' });
  assert.deepEqual([r.status, r.body.error], [409, 'Para vincularla a un escalado faltan en Remedy: Análisis.']);
  assert.equal(s.calls.filter(([fn]) => fn === 'platform_add_issue_note').length + s.writes.length, 0, 'ni el análisis');
});

test('para vincular, la nota obligatoria es su análisis: con él, aunque falten otras del método, se vincula', async () => {
  const onlyAnalysis = GROUP.map((i) => (i.id === 'INC33' ? { ...i, worklog: [note('ANALISIS')] } : i));
  const view = await setup([], { issues: onlyAnalysis, jiraApi: fakeJira() }).call('GET', ['INC33', 'escalation', 'SISUPAC-9211']);
  assert.deepEqual([view.body.required, view.body.missing], [[{ key: 'analysis', label: 'Análisis', note: { at: '2026-10-28 10:00', who: 'ANA' } }], []]);
  const s = setup([], { issues: onlyAnalysis, jiraApi: fakeJira() });
  assert.equal((await s.call('POST', ['INC33', 'escalation'], { key: 'SISUPAC-9211' })).body.ok, true);
  const none = await setup([], { issues: GROUP, jiraApi: fakeJira() }).call('GET', ['INC33', 'escalation', 'SISUPAC-9211']);
  assert.deepEqual(none.body.required, [{ key: 'analysis', label: 'Análisis', note: null }]);
});

test('resolver deja la nota [RESOLUCION] con la nota de cierre; escalar desde cero, [NUEVO ESCALADO] y Pendiente de proveedor', async () => {
  const r = setup([], { issues: RES });
  await r.call('POST', ['INC4', 'resolve'], SEND);
  const res = r.calls.filter(([fn]) => fn === 'platform_add_issue_note').map(([, a]) => [a.p_tag, a.p_body, a.p_visibility]);
  assert.deepEqual(res.map(([tag, , vis]) => [tag, vis]), [['RESOLUCION', 'internal'], [null, 'public']], 'y el mensaje al centro, público');
  assert.equal(res[0][1], 'Se relanza');
  const e = setup([], { issues: ESC_ISSUES });
  await e.call('POST', ['INC7', 'escalate'], { ...ESC, target: 'SISUPAC · N3', jiraPriority: 'CRITICAL' });
  const esc = e.calls.filter(([fn, a]) => fn === 'platform_add_issue_note' && a.p_tag !== 'ANTECEDENTES').map(([, a]) => [a.p_tag, a.p_body]);
  assert.deepEqual(esc, [['NUEVO ESCALADO', 'Escalada a SISUPAC · N3 (prioridad del Jira: CRITICAL). Timeouts'],
    [null, `Hello,

We have passed incident INC7 on to the responsible team (SISUPAC · N3) for review. It is now pending their response: we will let you know as soon as there is any news.

Thank you and best regards,

Support team`]]);
  assert.equal(e.calls.filter(([fn, a]) => fn === 'platform_add_issue_note' && a.p_visibility === 'public').length, 1, 'el aviso, público');
  assert.deepEqual(e.writes.filter((w) => w[0] === 'INC7'), [['INC7', { Status: 'Pending', Status_Reason: 'Third Party Vendor Action Reqd' }]]);
  // resuelta, por la causa raíz: la nota, sin cambiar su estado; sin el nombre del destino, el que llega
  const root = setup([], { issues: ESC_ISSUES });
  await root.call('POST', ['INC9', 'escalate'], ESC);
  assert.equal(root.calls.find(([fn]) => fn === 'platform_add_issue_note')[1].p_body, 'Escalada a sisupac. Timeouts');
  assert.deepEqual(root.writes.filter((w) => w[0] === 'INC9'), []);
});

test('actualizar un escalado (vincular o unir) avisa al centro con una nota pública, como al crearlo; una Resuelta, no', async () => {
  const s = setup([], { issues: GROUP, jiraApi: fakeJira() });
  await s.call('POST', ['INC30', 'escalation'], { key: 'SISUPAC-9211' });
  const notes = s.calls.filter(([fn]) => fn === 'platform_add_issue_note').map(([, a]) => [a.p_tag, a.p_visibility, a.p_body]);
  assert.deepEqual(notes.map(([tag, vis]) => [tag, vis]), [['ACTUALIZAR ESCALADO', 'internal'], [null, 'public']]);
  assert.equal(notes[1][2], `Hello,

Incident INC30 is the same problem that the responsible team is already looking into (reference SISUPAC-9211). We have linked it to that follow-up and it is now pending their response: we will let you know as soon as there is any news.

Thank you and best regards,

Support team`, 'su apertura («detalle») no es español: en inglés');
  // con la apertura en español, la carta en español
  const es = setup([], { issues: GROUP.map((i) => (i.id === 'INC30' ? { ...i, notes: 'Buenos días, no imprime las etiquetas en el puesto 3' } : i)), jiraApi: fakeJira() });
  await es.call('POST', ['INC30', 'escalation'], { key: 'SISUPAC-9211' });
  assert.equal(es.calls.filter(([fn, a]) => fn === 'platform_add_issue_note' && a.p_visibility === 'public')[0][1].p_body, `Hola,

La incidencia INC30 es el mismo problema que ya está revisando el equipo responsable (referencia SISUPAC-9211). La hemos unido a ese seguimiento y queda pendiente de su respuesta: os avisaremos en cuanto haya novedades.

Gracias y un saludo,

Equipo de soporte`);
  assert.deepEqual(s.writes.filter((w) => w[0] === 'nota').map((w) => w[2]['View Access']), ['Internal', 'Public'], 'en Remedy, la pública como pública');
  // unir por la causa raíz (Resuelta): sin aviso
  const root = setup([], { issues: [...ESC_ISSUES, issue('INC000027778368', { status: 'PENDING' })], jiraApi: fakeJira() });
  const r = await root.call('POST', ['INC9', 'escalate'], { mode: 'link', linked: 'other', linkedOther: 'INC000027778368', comment: 'x', step: '6' });
  assert.equal(r.body.notified, false);
  assert.equal(root.calls.filter(([fn, a]) => fn === 'platform_add_issue_note' && a.p_visibility === 'public').length, 0);
});

test('POST /:id/chase: reclamar respuesta deja la nota interna y, con el Sandbox, el comentario en su Jira', async () => {
  const comments = [];
  const issues = [...ISSUES, issue('INC40', { status: 'PENDING', vendorTicket: 'ITD: SISUPAC-9211; SISUARCH-1130' })];
  const s = setup([], { issues, jiraApi: fakeJira(comments), jiraComments: () => true });
  const r = await s.call('POST', ['INC40', 'chase'], { note: 'Reclamado a Proveedor: ¿hay novedades?', message: '¿hay novedades?' });
  assert.deepEqual(r.body, { id: 9, remedy: true, jira: 'commented', key: 'SISUPAC-9211' });
  assert.deepEqual(s.calls.find(([fn]) => fn === 'platform_add_issue_note')[1], { p_issue: 'INC40', p_body: 'Reclamado a Proveedor: ¿hay novedades?', p_visibility: 'internal', p_tag: null });
  assert.deepEqual(comments, [['SISUPAC-9211', 'Reclamación de soporte por INC40:\n\n¿hay novedades?']], 'en el primer Jira del número de proveedor');
  // sin el Sandbox, o sin Jira en el número de proveedor: solo la nota
  const off = setup([], { issues, jiraApi: fakeJira(comments) });
  assert.equal((await off.call('POST', ['INC40', 'chase'], { note: 'n', message: 'm' })).body.jira, 'skipped');
  assert.equal((await setup([], { issues: ISSUES, jiraApi: fakeJira(comments), jiraComments: () => true }).call('POST', ['INC3', 'chase'], { note: 'n', message: 'm' })).body.jira, 'skipped');
  assert.equal(comments.length, 1);
  // vacía o en una que no está pendiente, no
  assert.equal((await s.call('POST', ['INC40', 'chase'], { note: 'n', message: ' ' })).status, 400);
  assert.equal((await s.call('POST', ['INC1', 'chase'], { note: 'n', message: 'm' })).status, 409);
});

test('una escalada (Pendiente) de mi mesa se puede resolver: abre Resolver y deja la nota [RESOLUCION]', async () => {
  const issues = [...RES, issue('INC50', { ...ANA, status: 'PENDING', reason: 'THIRD_PARTY_VENDOR_ACTION_REQD', vendorTicket: 'SISUPAC-9211' })];
  const s = setup([], { issues });
  assert.equal((await s.call('GET', ['INC50', 'resolve'])).status, 200);
  assert.deepEqual((await s.call('POST', ['INC50', 'resolve'], SEND)).body, { ok: true, sent: true, note: true, resolved: true });
  assert.equal(s.calls.find(([fn]) => fn === 'platform_add_issue_note')[1].p_tag, 'RESOLUCION');
});

// un Jira resuelto, con sus transiciones, para diagnosticar y reabrir
const doneJira = (log = []) => ({
  ready: () => true,
  detail: async (key) => ({ key, summary: 'Error en ERA', status: 'Resolved', done: true, resolved: '2026-12-07 18:17:39', comments: [{ by: 'Luis', at: '2026-12-07 18:17:00', text: 'Era el filtro de la consulta' }] }),
  comment: async (key, body) => { log.push(['comment', key, body]); return { id: '1' }; },
  transitions: async () => [{ id: 't-Resolved', name: 'Resolved', to: { name: 'Resolved', category: 'done' } }, { id: 't-Backlog', name: 'Backlog', to: { name: 'Backlog', category: 'new' } }, { id: 't-En Curso', name: 'En Curso', to: { name: 'En Curso', category: 'indeterminate' } }],
  transition: async (key, id) => { log.push(['transition', key, id]); return null; },
});
const ESCALATED = [...ISSUES, issue('INC60', { ...ANA, status: 'PENDING', reason: 'THIRD_PARTY_VENDOR_ACTION_REQD', vendorTicket: 'ERA-4178' })];

test('la ficha de una escalada lleva el estado de su Jira (del vigía); su Jira, con el diagnóstico propuesto', async () => {
  const jira = { states: () => new Map([['ERA-4178', { state: 'resolved', at: '2026-12-07 18:17', status: 'Resolved' }]]), checkedAt: () => null, check: async () => {} };
  const s = setup([], { issues: ESCALATED, jira, jiraApi: doneJira(), jiraUrl: () => 'https://jira' });
  assert.deepEqual((await s.call('GET', ['INC60'])).body.issue.jira, { key: 'ERA-4178', state: 'resolved', at: '2026-12-07 18:17', status: 'Resolved' });
  assert.equal((await s.call('GET', ['INC1'])).body.issue.jira, undefined, 'sin escalar, nada');
  const j = (await s.call('GET', ['INC60', 'jira'])).body;
  assert.deepEqual([j.key, j.jira.status, j.url, j.diagnosis], ['ERA-4178', 'Resolved', 'https://jira/browse/ERA-4178', 'Diagnóstico del escalado de ERA-4178: Era el filtro de la consulta']);
  assert.deepEqual(j.closing, { by: 'Luis', at: '2026-12-07 18:17:00', text: 'Era el filtro de la consulta' });
  assert.equal((await s.call('GET', ['INC1', 'jira'])).status, 404);
});

test('establecer el diagnóstico: la nota [DIAGNOSTICO]; vacío o de otra persona, no', async () => {
  const s = setup([], { issues: ESCALATED });
  assert.deepEqual((await s.call('POST', ['INC60', 'diagnosis'], { text: ' Era el filtro ' })).body, { ok: true, started: true });
  assert.deepEqual(s.calls.find(([fn]) => fn === 'platform_add_issue_note')[1], { p_issue: 'INC60', p_body: 'Diagnóstico del escalado de ERA-4178: Era el filtro', p_visibility: 'internal', p_tag: 'DIAGNOSTICO' });
  assert.equal((await s.call('POST', ['INC60', 'diagnosis'], { text: ' ' })).status, 400);
  assert.equal((await s.call('POST', ['INC1', 'diagnosis'], { text: 'x' })).status, 403);
  // vuelve a En curso en Remedy (ya tiene responsable: no se toca); con el principio ya escrito, no se repite
  assert.deepEqual(s.writes.filter((w) => w[0] === 'INC60'), [['INC60', { Status: 'In Progress' }]]);
  const again = setup([], { issues: ESCALATED });
  await again.call('POST', ['INC60', 'diagnosis'], { text: 'Diagnóstico del escalado de ERA-4178: el filtro' });
  assert.equal(again.calls.find(([fn]) => fn === 'platform_add_issue_note')[1].p_body, 'Diagnóstico del escalado de ERA-4178: el filtro');
  // sin responsable en Remedy, pasa a nombre de quien la tiene en SIA
  const nobody = setup([{ issue_id: 'INC61', user_id: 'u-ana', user_name: 'Ana López' }], { issues: [...ISSUES, issue('INC61', { status: 'PENDING', assignee: '', vendorTicket: 'ERA-4178' })] });
  await nobody.call('POST', ['INC61', 'diagnosis'], { text: 'x' });
  assert.deepEqual(nobody.writes.filter((w) => w[0] === 'INC61'), [['INC61', { Status: 'In Progress', Assignee: 'Ana López' }]]);
});

test('reabrir el escalado: con el Sandbox, el Jira vuelve a un estado abierto y se comenta; en Remedy, [ACTUALIZAR ESCALADO]; sin él, solo la nota', async () => {
  const log = [];
  let checked = 0;
  const jira = { states: () => new Map(), checkedAt: () => null, check: async () => { checked++; } };
  const s = setup([], { issues: ESCALATED, jira, jiraApi: doneJira(log), jiraComments: () => true });
  const r = await s.call('POST', ['INC60', 'escalation', 'reopen'], { reason: 'Sigue fallando en el puesto 3' });
  assert.deepEqual(r.body, { ok: true, key: 'ERA-4178', jira: 'reopened', status: 'Backlog' });
  assert.deepEqual(log.map((l) => l.slice(0, 3)).map((l) => (l[0] === 'comment' ? [l[0], l[1]] : l)), [['transition', 'ERA-4178', 't-Backlog'], ['comment', 'ERA-4178']]);
  assert.equal(log[1][2], 'Reabierto por soporte (INC60): la solución no resuelve la incidencia.' + String.fromCharCode(10, 10) + 'Sigue fallando en el puesto 3');
  const note = s.calls.find(([fn]) => fn === 'platform_add_issue_note')[1];
  assert.deepEqual([note.p_tag, note.p_body], ['ACTUALIZAR ESCALADO', 'Reabierto el escalado ERA-4178 (pasa a Backlog): Sigue fallando en el puesto 3']);
  assert.equal(checked, 1, 'el vigía lo vuelve a mirar');
  // sin el Sandbox: la nota, y en Jira nada
  const off = setup([], { issues: ESCALATED, jira, jiraApi: doneJira(log) });
  assert.equal((await off.call('POST', ['INC60', 'escalation', 'reopen'], { reason: 'x' })).body.jira, 'skipped');
  assert.equal(log.length, 2);
  // sin motivo, sin Jira resuelto o sin Jira, no
  assert.equal((await s.call('POST', ['INC60', 'escalation', 'reopen'], { reason: '' })).status, 400);
  const open = setup([], { issues: ESCALATED, jira, jiraApi: { ...doneJira(), detail: async (key) => ({ key, status: 'Backlog', done: false, resolved: '', comments: [] }) }, jiraComments: () => true });
  assert.match((await open.call('POST', ['INC60', 'escalation', 'reopen'], { reason: 'x' })).body.error, /no está resuelto/);
  assert.equal((await setup([], { issues: ESCALATED, jira }).call('POST', ['INC60', 'escalation', 'reopen'], { reason: 'x' })).status, 409, 'sin Jira, no se puede mirar');
});

test('resolver exige la categorización completa, con título: Resolver lo dice al abrirse y el bridge lo rechaza', async () => {
  const bare = [...RES, issue('INC70', { ...ANA, summary: '100497 Alta', categorization: { product: ['AYS BR', '', ''], productName: '', operational: '' } })];
  const s = setup([], { issues: bare });
  assert.deepEqual((await s.call('GET', ['INC70', 'resolve'])).body.check.categorization, ['Título', 'Producto · nivel 2', 'Producto · nivel 3', 'Nombre de producto', 'Categoría operacional']);
  assert.deepEqual((await s.call('GET', ['INC4', 'resolve'])).body.check.categorization, [], 'la de Ana, completa');
  const r = await s.call('POST', ['INC70', 'resolve'], SEND);
  assert.deepEqual([r.status, r.body.error], [409, 'Para resolver falta la categorización: complétala en la pestaña Categorización.']);
  assert.equal(s.calls.filter(([fn]) => fn === 'platform_add_issue_note').length, 0);
  // sin el catálogo de Remedy, solo el título
  const csv = setup([], { issues: bare, catalogs: null });
  assert.deepEqual((await csv.call('GET', ['INC70', 'resolve'])).body.check.categorization, ['Título']);
});

test('crear un escalado nuevo completa la nota [ANTECEDENTES] con lo buscado en Jira: la mía y en plazo se edita; si no, una nueva', async () => {
  const mine = { id: 21, author_id: 'u-ana', author_name: 'Ana López', tag: 'ANTECEDENTES', body: 'Antecedentes: ninguno en los últimos 3 meses.', visibility: 'internal', created_at: '2026-10-04T10:00:00Z', edited_at: null };
  const s = setup([], { issues: ESC_ISSUES, teamNotes: [mine] });
  const r = await s.call('POST', ['INC7', 'escalate'], { ...ESC, jiraFound: 'SISUPAC-9211,ITSMECOM-5804475' });
  assert.equal(r.body.background, 'edited');
  const line = 'Antecedentes en Jira (al escalar): 2 escalados parecidos (SISUPAC-9211, ITSMECOM-5804475), ninguno del mismo problema: se crea uno nuevo.';
  assert.deepEqual(s.calls.find(([fn]) => fn === 'platform_edit_issue_note')[1], { p_note: 21, p_body: 'Antecedentes: ninguno en los últimos 3 meses.' + String.fromCharCode(10) + line });
  assert.ok(s.writes.some((w) => w[0] === 'nota' && w[2]['Detailed Description'].startsWith('[ANTECEDENTES] Antecedentes: ninguno') && w[2]['Detailed Description'].endsWith(line)), 'en Remedy, como nota nueva');
  // de otra persona (o pasado el plazo): una nueva, con lo que decía
  const other = setup([], { issues: ESC_ISSUES, teamNotes: [{ ...mine, author_id: 'u-luis' }] });
  assert.equal((await other.call('POST', ['INC7', 'escalate'], ESC)).body.background, 'added');
  assert.equal(other.calls.filter(([fn]) => fn === 'platform_edit_issue_note').length, 0);
  const added = other.calls.filter(([fn, a]) => fn === 'platform_add_issue_note' && a.p_tag === 'ANTECEDENTES');
  assert.equal(added.length, 1);
  assert.ok(added[0][1].p_body.endsWith('Antecedentes en Jira (al escalar): ningún escalado del mismo problema.'));
});

test('escalar desde cero a un N3: la etiqueta ITD y, sola, la categoría de bug del sistema (con el nombre de producto simulado); a otro nivel, nada; en una petición, solo la etiqueta', async () => {
  const s = setup([], { issues: ESC_ISSUES });
  const r = await s.call('POST', ['INC7', 'escalate'], { ...ESC, level: 'N3' });
  assert.equal(r.body.categorized, true);
  assert.deepEqual(s.writes.filter((w) => w[0] === 'INC7').map((w) => w[1]), [
    { Status: 'Pending', Status_Reason: 'Third Party Vendor Action Reqd' },
    { TAGS: 'ITD', 'Categorization Tier 3': 'BUG DEL SISTEMA', 'Product Name': 'GESTION' },
  ]);
  const n2 = setup([], { issues: ESC_ISSUES });
  assert.equal((await n2.call('POST', ['INC7', 'escalate'], { ...ESC, level: 'N2' })).body.categorized, undefined);
  const request = setup([], { issues: ESC_ISSUES.map((i) => (i.id === 'INC7' ? { ...i, serviceType: 'User Service Request' } : i)) });
  assert.equal((await request.call('POST', ['INC7', 'escalate'], { ...ESC, level: 'N3' })).body.categorized, undefined, 'una petición, sin categoría');
  assert.deepEqual(request.writes.filter((w) => w[0] === 'INC7').at(-1), ['INC7', { TAGS: 'ITD' }], 'pero con la etiqueta de N3');
  const tagged = setup([], { issues: ESC_ISSUES.map((i) => (i.id === 'INC7' ? { ...i, tags: 'SIGLO_TIP_SOL=11;PRIO' } : i)) });
  await tagged.call('POST', ['INC7', 'escalate'], { ...ESC, level: 'N3' });
  assert.equal(tagged.writes.at(-1)[1].TAGS, 'SIGLO_TIP_SOL=11;PRIO;ITD', 'las demás etiquetas se quedan');
});

test('unir o vincular a un escalado de un N3 también lo categoriza como bug del sistema; a uno de otro nivel, no', async () => {
  const BUG = { TAGS: 'ITD', 'Categorization Tier 3': 'BUG DEL SISTEMA', 'Product Name': 'GESTION' };
  const LINK = { mode: 'link', linked: 'other', linkedOther: 'SISUPAC-9211', comment: 'Otra más', step: '6' };
  const unir = setup([], { issues: ESC_ISSUES, jiraApi: fakeJira() });
  assert.equal((await unir.call('POST', ['INC7', 'escalate'], { ...LINK, level: 'N3' })).body.categorized, true);
  assert.deepEqual(unir.writes.filter((w) => w[0] === 'INC7').at(-1), ['INC7', BUG]);
  const n2 = setup([], { issues: ESC_ISSUES, jiraApi: fakeJira() });
  assert.equal((await n2.call('POST', ['INC7', 'escalate'], { ...LINK, level: 'N2' })).body.categorized, undefined);
  const vincular = setup([], { issues: GROUP, jiraApi: fakeJira() });
  assert.equal((await vincular.call('POST', ['INC30', 'escalation'], { key: 'SISUPAC-9211', level: 'N3' })).body.categorized, true);
  assert.deepEqual(vincular.writes.filter((w) => w[0] === 'INC30').at(-1), ['INC30', BUG]);
  assert.equal((await setup([], { issues: GROUP, jiraApi: fakeJira() }).call('POST', ['INC30', 'escalation'], { key: 'SISUPAC-9211' })).body.categorized, undefined, 'sin nivel, no');
});

test('resolver la pasa a Resuelta en Remedy, con «acción adicional innecesaria» y la nota de cierre como resolución; si Remedy no la acepta, ni la nota', async () => {
  const s = setup([], { issues: RES });
  await s.call('POST', ['INC4', 'resolve'], SEND);
  assert.deepEqual(s.writes.filter((w) => w[0] === 'INC4'), [['INC4', { Status: 'Resolved', Status_Reason: 'No Further Action Required', Resolution: 'Se relanza' }]]);
  const refused = setup([], { issues: RES, remedyFails: 'Remedy: no' });
  const r = await refused.call('POST', ['INC4', 'resolve'], SEND);
  assert.deepEqual([r.status, r.body.error], [400, 'Remedy no la ha resuelto: Remedy: no']);
  assert.equal(refused.calls.filter(([fn]) => fn === 'platform_add_issue_note').length, 0);
  assert.notEqual((await refused.call('GET', ['INC4', 'resolve'])).body.draft, undefined, 'el borrador sigue');
});

test('resolver deja el mensaje de resolución al centro como nota pública: el del informe (retocado) o, sin él, uno con lo escrito en forma de carta', async () => {
  const s = setup([], { issues: RES });
  await s.call('POST', ['INC4', 'resolve'], { ...SEND, message: '  Hola, ya está.  ' });
  const pub = s.calls.filter(([fn, a]) => fn === 'platform_add_issue_note' && a.p_visibility === 'public').map(([, a]) => a.p_body);
  assert.deepEqual(pub, ['Hola, ya está.']);
  assert.ok(s.writes.some((w) => w[0] === 'nota' && w[2]['View Access'] === 'Public' && w[2]['Detailed Description'] === 'Hola, ya está.'), 'en Remedy, pública');
  const composed = setup([], { issues: RES });
  await composed.call('POST', ['INC4', 'resolve'], { ...SEND, what: 'Se paró [imagen1]', lang: 'en' });
  const text = composed.calls.find(([fn, a]) => fn === 'platform_add_issue_note' && a.p_visibility === 'public')[1].p_body;
  assert.equal(text, ['Hello,', '', 'What happened', 'Se paró', '', 'How it was solved', 'Se relanzó', '', 'What we will do to prevent it', 'Corrección pedida', '', 'Thank you and best regards,', '', 'Support team'].join(String.fromCharCode(10)));
  assert.equal((await setup([], { issues: RES }).call('POST', ['INC4', 'resolve'], { ...SEND, message: 7 })).status, 400);
});

test('POST /:id/transfer-team: en Remedy lo de ese equipo, su nota y, si sale de la cola, deja de ser de quien la tenía en SIA; sin nota o a un equipo que no vale, no', async () => {
  const mine = [...ISSUES, issue('INC80', { ...ANA, status: 'IN_PROGRESS', tags: '' })];
  const s = setup([], { issues: mine });
  const r = await s.call('POST', ['INC80', 'transfer-team'], { team: 'oficina', note: '@OTN2, os traspasamos esta incidencia para su revisión. Gracias' });
  assert.deepEqual(r.body, { ok: true, team: 'Oficina técnica', left: true });
  assert.deepEqual(s.writes.filter((w) => w[0] === 'INC80'), [['INC80', { 'Assigned Group': 'AYS OFICINA TECNICA - CD2', Status: 'Assigned', Assignee: null }]]);
  assert.deepEqual(s.calls.find(([fn]) => fn === 'platform_add_issue_note')[1], { p_issue: 'INC80', p_body: '@OTN2, os traspasamos esta incidencia para su revisión. Gracias', p_visibility: 'internal', p_tag: null });
  assert.deepEqual(s.calls.find(([fn]) => fn === 'platform_release_issue')[1], { p_issue: 'INC80' });
  const pet = setup([], { issues: mine });
  await pet.call('POST', ['INC80', 'transfer-team'], { team: 'peticion', note: 'Etiquetamos este ticket como petición' });
  assert.deepEqual(pet.calls.find(([fn]) => fn === 'platform_add_issue_note')[1], { p_issue: 'INC80', p_body: 'Etiquetamos este ticket como petición', p_visibility: 'internal', p_tag: 'ACT' });
  assert.equal((await s.call('POST', ['INC80', 'transfer-team'], { team: 'sga', note: 'x' })).status, 400, 'de SGA a SGA, no');
  assert.equal((await s.call('POST', ['INC80', 'transfer-team'], { team: 'tsys', note: ' ' })).status, 400);
  assert.equal((await s.call('POST', ['INC1', 'transfer-team'], { team: 'tsys', note: 'x' })).status, 403, 'de otra persona');
});

test('POST /:id/transfer-team a SISU o SGA: sigue siendo suya; si elige devolverla a la cola, Asignada, sin responsable y deja de ser suya', async () => {
  const mine = [...ISSUES, issue('INC81', { ...ANA, status: 'IN_PROGRESS', tags: 'SIGLO_TIP_SOL=1' })];
  const keep = setup([], { issues: mine });
  assert.deepEqual((await keep.call('POST', ['INC81', 'transfer-team'], { team: 'sisu', note: 'Es de SISU' })).body, { ok: true, team: 'AYS SOPORTE - SISU', left: false });
  assert.deepEqual(keep.writes.filter((w) => w[0] === 'INC81'), [['INC81', { TAGS: 'SIGLO_TIP_SOL=1;SISUINC' }]]);
  assert.equal(keep.calls.filter(([fn]) => fn === 'platform_release_issue').length, 0, 'sigue siendo suya en SIA');
  const back = setup([], { issues: mine });
  assert.equal((await back.call('POST', ['INC81', 'transfer-team'], { team: 'sisu', note: 'Es de SISU', release: true })).body.left, true);
  assert.deepEqual(back.writes.filter((w) => w[0] === 'INC81'), [['INC81', { TAGS: 'SIGLO_TIP_SOL=1;SISUINC', Status: 'Assigned', Assignee: null }]]);
  assert.equal(back.calls.filter(([fn]) => fn === 'platform_release_issue').length, 1);
});
