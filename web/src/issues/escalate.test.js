import test from 'node:test';
import assert from 'node:assert/strict';
import { parseTickets, ticketCheck, jiraPriority, stepMissing, stepWarning, resumeStep, targetOf, isN3, reportsToTeams, resultTicket, teamsReport, recommendTicket, escalationGroup, vendorTicketOf, remedyUpdate, byForm, formTicketCheck, n3CallSteps, searchScope, destOfTicket, recommendDests, problemWords, RECO_MIN, STEPS, FEED, REVIEW, reviewScope, nextOf, prevOf, titleOf, feedComment } from './escalate.js';
import { DESTINATIONS } from './escalate-catalog.js';

const dest = (id) => DESTINATIONS.find((d) => d.id === id);

test('el ticket: los prefijos de hoy fuera y varios tickets separados', () => {
  assert.deepEqual(parseTickets('ITD: sisupac-9211'), { tickets: ['SISUPAC-9211'], bad: [] });
  assert.deepEqual(parseTickets('SISUPAC-9211, ITSMECOM-5804475'), { tickets: ['SISUPAC-9211', 'ITSMECOM-5804475'], bad: [] });
  assert.deepEqual(parseTickets('TEC: MOCA'), { tickets: [], bad: ['MOCA'] });
  assert.deepEqual(parseTickets('INC000027778368'), { tickets: ['INC000027778368'], bad: [] });
  assert.deepEqual(parseTickets('INC00002777'), { tickets: [], bad: ['INC00002777'] });
});

test('el ticket al que se une: vacío, válido, limpiado, mal escrito y varios', () => {
  assert.deepEqual(ticketCheck(''), { state: 'empty' });
  assert.deepEqual(ticketCheck('SISUPAC-9211'), { state: 'ok', value: 'SISUPAC-9211', changed: false });
  assert.deepEqual(ticketCheck('ITD: SISUPAC-9211'), { state: 'ok', value: 'SISUPAC-9211', changed: true });
  assert.equal(ticketCheck('TEC: MOCA').state, 'bad');
  assert.equal(ticketCheck('SISUPAC-1, WOSPAC-2').state, 'many');
});

test('la prioridad del Jira', () => {
  assert.deepEqual(['CRITICAL', 'HIGH', 'MEDIUM', 'LOW'].map(jiraPriority), ['CRITICAL', 'HIGH', 'MEDIUM', 'MEDIUM']);
});

const ISSUE = { id: 'INC000027698079', priority: 'MEDIUM', center: '100497' };
const CTX = { dests: DESTINATIONS, issue: ISSUE };
const missing = (n, v) => stepMissing(n, { mode: 'escalate', ...v }, CTX);

test('dos flujos con el mismo aspecto: actualizar el escalado, o uno nuevo hasta el resumen', () => {
  assert.deepEqual(STEPS.map((s) => s.title), ['Coincidencias', 'A quién', 'Segunda revisión', 'Motivo', 'Requisitos', 'Resumen', 'Actualizar escalado']);
  assert.deepEqual([nextOf('link', 1), nextOf('link', FEED), prevOf('link', FEED)], [FEED, null, 1]);
  assert.deepEqual([nextOf('escalate', 1), nextOf('escalate', 4), nextOf('escalate', 5), prevOf('escalate', 2)], [2, 5, null, 1]);
  assert.equal(titleOf(FEED), 'Actualizar escalado');
  // la segunda revisión, entre «A quién» y «Motivo»
  assert.deepEqual([nextOf('escalate', 2), nextOf('escalate', REVIEW), prevOf('escalate', 3), prevOf('escalate', REVIEW)], [REVIEW, 3, REVIEW, 2]);
});

test('actualizar escalado: el comentario empieza con lo nuevo de la incidencia y no se une sin él', () => {
  const check = { notes: [{ key: 'initial', note: { text: 'No lee' } }, { key: 'analysis', note: { text: 'Timeouts' } }] };
  assert.equal(feedComment({ id: 'INC1', center: '100497' }, check), 'Nueva incidencia relacionada: INC1 (centro 100497).\n\nSituación inicial: No lee\n\nAnálisis: Timeouts');
  assert.equal(feedComment({ id: 'INC1' }, { notes: [] }), 'Nueva incidencia relacionada: INC1.');
  assert.deepEqual(missing(FEED, { mode: 'link', comment: ' ' }), { field: 'comment', text: 'Escribe el comentario para seguir' });
  assert.equal(missing(FEED, { mode: 'link', comment: 'x' }), null);
});

test('paso 1: sin ticket se sigue a escalar; al unir, un ticket válido (TC-02)', () => {
  assert.equal(missing(1, {}), null);   // «Ninguno: escalar»
  assert.deepEqual(missing(1, { mode: 'link' }), { field: 'linked', text: 'Elige el escalado para seguir' });
  assert.equal(missing(1, { mode: 'link', linked: 'SISUPAC-9211' }), null);
  assert.deepEqual(missing(1, { mode: 'link', linked: 'other', linkedOther: 'MOCA' }), { field: 'linkedOther', text: 'Escribe una clave válida para seguir' });
  assert.equal(missing(1, { mode: 'link', linked: 'other', linkedOther: 'ITD: ERA-4170' }), null);
  assert.equal(targetOf({ mode: 'link', linked: 'other', linkedOther: 'ITD: ERA-4170' }, DESTINATIONS), 'ERA-4170');
});

test('paso 2: sin destino del catálogo no se sigue (TC-09)', () => {
  assert.deepEqual(missing(2, {}), { field: 'dest', text: 'Elige el equipo para seguir' });
  assert.deepEqual(missing(2, { dest: 'other', destOther: 'Equipo X' }), { field: 'dest', text: 'Elige el equipo para seguir' });   // solo del catálogo (un borrador de antes con «fuera del mapa»)
  assert.equal(missing(2, { dest: 'sisupac' }), null);
});

test('paso 3: el motivo, siempre', () => {
  assert.equal(missing(3, {}).field, 'reason');
  assert.equal(missing(3, { reason: 'Timeouts' }), null);
});

test('paso 4: la prioridad en todo Jira; en N3, la llamada, el artefacto y la versión; la evidencia, si no queda rastro (TC-10)', () => {
  assert.equal(DESTINATIONS.filter(isN3).length, 8 + 6 + 13);   // las tres cajas N3 de la #185
  assert.equal(isN3(dest('ffmdata')), false);   // EcomFFM Data se escala como los N2, en ITSMECOM
  assert.deepEqual(missing(4, { dest: 'sisupac' }), { field: 'jiraPriority', text: 'Elige la prioridad para seguir' });
  assert.deepEqual(missing(4, { dest: 'sisupac', jiraPriority: 'MEDIUM' }), { field: 'n3Call', text: 'Di si requiere llamada a N3 para seguir' });
  assert.deepEqual(missing(4, { dest: 'sisupac', jiraPriority: 'MEDIUM', n3Call: 'no' }), { field: 'artifact', text: 'Elige el artefacto para seguir' });
  assert.deepEqual(missing(4, { dest: 'sisupac', jiraPriority: 'MEDIUM', n3Call: 'no', artifact: 'XX' }).field, 'artifact');
  assert.deepEqual(missing(4, { dest: 'sisupac', jiraPriority: 'MEDIUM', n3Call: 'yes', artifact: 'HHT', version: ' ' }), { field: 'version', text: 'Escribe la versión para seguir' });
  assert.equal(missing(4, { dest: 'sisupac', jiraPriority: 'MEDIUM', n3Call: 'yes', artifact: 'HHT', version: '7.18' }), null);
  assert.equal(missing(4, { dest: 'returns', jiraPriority: 'HIGH' }), null);   // N2: solo la prioridad
  assert.equal(missing(4, { dest: 'returns' }).field, 'jiraPriority');
  assert.equal(missing(4, { dest: 'maestros' }), null);
  // el recordatorio de Teams: equipo N3 SISU y prioridad Muy importante o más; no bloquea
  assert.deepEqual(['BLOCKER', 'CRITICAL', 'HIGH', 'MEDIUM'].map((p) => reportsToTeams(dest('sisupac'), p)), [true, true, true, false]);
  assert.deepEqual(['sisuinbnd', 'ioplplat', 'era', 'sgaewmsap', 'returns'].map((id) => reportsToTeams(dest(id), 'CRITICAL')), [true, true, true, false, false]);   // ERA, con las normas de SISU
  assert.equal(missing(4, { dest: 'sisupac', jiraPriority: 'CRITICAL', n3Call: 'no', artifact: 'SRV', version: '1' }), null);   // IOP abre su incidencia de Remedy
  for (const d of ['operaciones', 'as400']) assert.equal(missing(4, { dest: d }).field, 'sent');
  assert.equal(missing(4, { dest: 'operaciones', sent: 'Correo de las 10:12' }), null);
  assert.equal(missing(5, {}), null);
});

test('el borrador se retoma en su paso si los de antes siguen completos (TC-04); al unir, en el 1', () => {
  assert.equal(resumeStep(null, CTX), 1);
  assert.equal(resumeStep({ mode: 'escalate', dest: 'sisupac', reason: 'x', step: '4' }, CTX), 4);
  assert.equal(resumeStep({ mode: 'escalate', dest: 'sisupac', reason: 'x', step: 5 }, CTX), 4);   // faltan los requisitos
  assert.equal(resumeStep({ mode: 'escalate', dest: 'sisupac', reason: 'x', jiraPriority: 'HIGH', n3Call: 'no', artifact: 'SRV', version: '1', step: 5 }, CTX), 5);
  assert.equal(resumeStep({ mode: 'escalate', dest: 'sisupac', reason: '', step: 5 }, CTX), 3);
  assert.equal(resumeStep({ mode: 'link', linked: 'SISUPAC-9211', step: 3 }, CTX), 1);
  assert.equal(resumeStep({ mode: 'link', linked: 'SISUPAC-9211', step: 6 }, CTX), 6);   // nutriendo: vuelve al comentario
  assert.equal(resumeStep({ mode: 'link', linked: 'other', linkedOther: 'MOCA', step: 6 }, CTX), 1);
});

test('avisos que se pueden pasar por alto: se sigue, pero avisando, como en Resolver', () => {
  const warn = (n, v, o = {}) => stepWarning(n, { mode: 'escalate', ...v }, { ...CTX, found: [{ ticket: 'SISUPAC-9211' }], ...o });
  // unir: la recurrencia en Jira tiene que haberlo encontrado (da igual mayúsculas o prefijos)
  assert.equal(warn(1, { mode: 'link', linked: 'other', linkedOther: 'itd: sisupac-9211' }), null);
  assert.match(warn(1, { mode: 'link', linked: 'other', linkedOther: 'ITD: ERA-4170' }).text, /^¿ERA-4170 es el mismo problema\?$/);
  assert.equal(warn(1, { mode: 'link', linked: 'SISUPAC-9211' }, { found: [] }).ok, 'Unir igualmente');
  assert.equal(warn(1, {}), null);   // seguir sin ticket no avisa
  // el motivo, muy breve
  assert.equal(warn(3, { reason: 'Va lento' }).title, 'Motivo muy breve');
  assert.equal(warn(3, { reason: 'x'.repeat(80) }), null);
  // la prioridad del Jira que no toca (la auditoría resta −1)
  assert.match(warn(4, { dest: 'sisupac', jiraPriority: 'BLOCKER' }).text, /le toca «Importante»; has elegido «Bloqueo»/);
  assert.equal(warn(4, { dest: 'sisupac', jiraPriority: 'MEDIUM' }), null);
  assert.equal(warn(4, { dest: 'maestros', jiraPriority: 'BLOCKER' }), null);   // no abre Jira: no cuenta
  // la evidencia, muy breve, cuando es la única prueba
  assert.equal(warn(4, { dest: 'operaciones', sent: 'Correo' }).title, 'Evidencia muy breve');
  assert.equal(warn(4, { dest: 'operaciones', sent: 'Correo a operaciones@ a las 10:12 con los logs del proceso y la captura del error de la mesa 3.' }), null);
});

test('el ticket que queda al acabar: el elegido al unir; al escalar, de ejemplo hasta conectar Jira', () => {
  assert.deepEqual(resultTicket({ mode: 'link', linked: 'other', linkedOther: 'itd: era-4170' }, DESTINATIONS), { ticket: 'ERA-4170', sample: false });
  assert.deepEqual(resultTicket({ mode: 'escalate', dest: 'sisupac' }, DESTINATIONS, () => 0.5), { ticket: 'SISUPAC-5500', sample: true });
  for (let i = 0; i < 50; i++) assert.match(resultTicket({ mode: 'escalate', dest: 'sgaewmsap' }, DESTINATIONS).ticket, /^SGAEWMSAP-\d{4}$/);   // {PROYECTO}-{4 cifras}
  assert.deepEqual(resultTicket({ mode: 'escalate', dest: 'maestros' }, DESTINATIONS), { ticket: 'INC000000000000', sample: true });
  assert.equal(resultTicket({ mode: 'escalate', dest: 'operaciones' }, DESTINATIONS), null);   // por correo: sin ticket
  assert.equal(resultTicket({ mode: 'escalate', dest: 'other', destOther: 'X' }, DESTINATIONS), null);
});

test('problema de SISU urgente: el mensaje para Teams, «P{1|2} - Jira - Remedy - resumen»; P1 si es Crítico, P2 si es Muy importante', () => {
  const issue = { id: 'INC000027698079', text: 'No lee el túnel RFID' };
  const report = (v, ticket = 'SISUPAC-4821') => teamsReport({ mode: 'escalate', dest: 'sisupac', ...v }, DESTINATIONS, issue, ticket);
  assert.equal(report({ jiraPriority: 'CRITICAL' }), 'P1 - SISUPAC-4821 - INC000027698079 - No lee el túnel RFID');
  assert.equal(report({ jiraPriority: 'HIGH' }), 'P2 - SISUPAC-4821 - INC000027698079 - No lee el túnel RFID');
  assert.equal(report({ jiraPriority: 'BLOCKER' }).slice(0, 3), 'P1 ');
  assert.equal(report({ jiraPriority: 'MEDIUM' }), null);   // Importante: no se reporta
  assert.equal(report({ dest: 'sgaewmsap', jiraPriority: 'CRITICAL' }), null);   // no es de SISU
  assert.equal(report({ mode: 'link', jiraPriority: 'CRITICAL' }), null);   // al unir no se crea nada
});

test('escalados parecidos en Jira: dónde se buscan según el origen y a qué destino es cada ticket', () => {
  const sisu = searchScope({ sisu: true, category: 'TALLER REOP JAPON › DEVOLUCION PRODUCTO › SISU Backstock', text: 'TALLER REOP JAPON' }, DESTINATIONS);
  assert.ok(sisu.projects.includes('SISUBCKSTK') && sisu.projects.includes('SGARFIDIN') && sisu.projects.includes('ITSMECOM'));
  assert.ok(!sisu.projects.includes('SGAEWMSAP'), 'ni los N3 del otro origen');
  assert.ok(!DESTINATIONS.some((d) => d.id === 'changemgt'), 'CHANGEMGT, fuera de Escalar');
  assert.equal(sisu.projects.filter((p) => p === 'ITSMECOM').length, 1);
  assert.deepEqual(sisu.near, ['SISUBCKSTK']);   // su módulo, por la categoría
  const sga = searchScope({ sisu: false, category: 'MECO › MSR › STOCK', text: 'x' }, DESTINATIONS);
  assert.ok(sga.projects.includes('SGAMSRAP') && !sga.projects.includes('SISUPAC'));
  assert.deepEqual(sga.near, ['SGAMSRAP']);
  assert.equal(destOfTicket({ project: 'SISUBCKSTK' }, DESTINATIONS).id, 'sisubckstk');
  assert.equal(destOfTicket({ project: 'ITSMECOM', team: 'jsdsoportereturns' }, DESTINATIONS).id, 'returns');
  assert.equal(destOfTicket({ project: 'ITSMECOM', team: 'jsdotro' }, DESTINATIONS), null);
});

test('recomendar equipo: solo con confianza suficiente, por su módulo, escalados parecidos y lo que cubre', () => {
  const issue = { sisu: true, text: 'TALLER REOP JAPON ECOM ONLINE RETURNS', category: 'TALLER REOP JAPON › DEVOLUCION PRODUCTO › SISU Backstock',
    notes: 'El centro reporta lentitud en las lecturas de RFID en SISU Backstock.' };
  const analysis = 'Las lecturas RFID tardan 8 s en validarse. Requiere revisión de desarrollo.';
  assert.deepEqual(problemWords(issue, analysis).slice(0, 4), ['lentitud', 'lecturas', 'rfid', 'backstock']);
  assert.ok(!problemWords(issue, analysis).includes('revision'), 'las palabras vacías, también con tilde');
  // su módulo y lo que cubre: SISU Backstock, con confianza media; un solo escalado del mismo centro no basta
  const found = [{ ticket: 'SISUARCH-825', dest: 'sisuarch', why: ['Mismo centro'] }];
  assert.deepEqual(recommendDests(issue, DESTINATIONS, found, analysis), [{ id: 'sisubckstk', score: 4, level: 'mid', reasons: ['Es su módulo: SISU Backstock', 'Cubre «backstock»'] }]);
  // con dos escalados parecidos abiertos en otro equipo, ese también sale y con confianza alta
  const close = [{ ticket: 'SISUARCH-1', dest: 'sisuarch', why: ['Resumen parecido (rfid)'] }, { ticket: 'SISUARCH-2', dest: 'sisuarch', why: ['Mismo centro', 'Resumen parecido (lentitud)'] }];
  const recos = recommendDests(issue, DESTINATIONS, close, analysis);
  assert.deepEqual(recos.map((r) => [r.id, r.level]), [['sisubckstk', 'mid'], ['sisuarch', 'mid']]);
  assert.match(recos[1].reasons[0], /^Escalado parecido abierto: SISUARCH-1, SISUARCH-2$/);
  assert.equal(recommendDests(issue, DESTINATIONS, [...close, { ticket: 'SISUARCH-3', dest: 'sisuarch', why: ['Resumen parecido (rfid)'] }], analysis)[0].level, 'high');
  // sin señales, ninguna; y nunca un equipo del otro origen ni uno sin Jira
  assert.deepEqual(recommendDests({ sisu: false, text: 'ECOM ZARA', category: 'X › Y' }, DESTINATIONS), []);
  assert.ok(recommendDests(issue, DESTINATIONS, close, analysis).every((r) => r.score >= RECO_MIN && !['sgaewmsap', 'maestros'].includes(r.id)));
  assert.ok(recos.length <= 3);
});

test('llamada a N3 en SISU: create alert en MoninBot con el tag de escalado del equipo', () => {
  assert.deepEqual(n3CallSteps(dest('sisupac')), [{ text: 'Ejecuta en MoninBot el comando', copy: 'create alert' }, { text: 'Alerta al equipo SISU Packing con su tag de escalado', copy: 'Sisu_Packing' }]);
  const tags = Object.fromEntries(['sisustock', 'sisustockg', 'sisusort', 'sisupick', 'sisuorderm', 'sisuordt', 'sisuinbnd', 'sisuarch'].map((id) => [id, n3CallSteps(dest(id))[1].copy]));
  assert.deepEqual(tags, { sisustock: 'Sisu_Stock', sisustockg: 'Sisu_Stock', sisusort: 'Sisu_Sorting', sisupick: 'Sisu_Picking', sisuorderm: 'Sisu_Ordermanagement', sisuordt: 'Sisu_Ordermanagement', sisuinbnd: 'Sisu_Inbound', sisuarch: 'SISU_Architecture' });
  assert.equal(n3CallSteps(dest('sisubckstk'))[1].copy, 'SISU_Backstock');
  for (const id of ['sisuvmngr', 'sisuperfor']) assert.match(n3CallSteps(dest(id))[1].text, /no tiene tag de escalado: es un módulo sin impacto operacional importante, así que la alerta no debe ser importante$/);
  assert.equal(n3CallSteps(dest('ioplplat'))[1].copy, 'Logistics_Platform');
  // todos los N3 SISU del catálogo tienen tag o son de poco impacto a propósito
  assert.ok(DESTINATIONS.filter((d) => d.group === 'N3 SISU').every((d) => d.alertTag || d.lowImpact));
  assert.equal(n3CallSteps(dest('returns')), null);   // N2: sin llamada a N3
  // N3 Ambas
  assert.deepEqual(n3CallSteps(dest('wosshpeshp')), [{ text: 'Ejecuta en MoninBot el comando', copy: 'create alert' }, { text: 'Alerta al equipo ESHP con su tag de escalado', copy: 'Ships_eCOM' },
    { text: 'Solo si falla MoninBot, llama a la guardia', copy: '608 460 023' }]);
  for (const id of ['sgarfidin-inbound', 'sgarfidin-car']) assert.equal(n3CallSteps(dest(id))[0].copy, '689 253 220');
  assert.deepEqual(n3CallSteps(dest('fleetmngr')), [{ text: 'Llama a la guardia N3 de Fleet Manager (APL)', copy: '692 961 159' }, { text: 'Llama a la guardia N3 de Fleet Manager (Cloud)', copy: '698 166 588' }]);
  assert.deepEqual(n3CallSteps(dest('techottimms')), [{ text: 'IMMS no tiene guardia N3' }]);   // sin guardia, se dice
  assert.equal(n3CallSteps(dest('era'))[1].copy, 'Sisu_Backstock');
  // todos los N3 del catálogo, con su guardia mapeada (o sin ella a propósito)
  assert.ok(DESTINATIONS.filter((d) => d.group?.startsWith('N3')).every((d) => d.alertTag || d.guardPhones || d.noGuard || d.lowImpact));
  // N3 SGA: llamar a la guardia N3 del equipo
  assert.deepEqual(n3CallSteps(dest('sgaewmsap')), [{ text: 'Llama a la guardia N3 de EWMS', copy: '619 384 372' }]);
  const phones = Object.fromEntries(DESTINATIONS.filter((d) => d.group === 'N3 SGA').map((d) => [d.id, n3CallSteps(d)[0].copy]));   // un teléfono cada uno
  assert.deepEqual(phones, { sgaewmsap: '619 384 372', sgamsrap: '615 908 701', sgamssap: '638 538 257', wospac: '608 253 851', wosinbrcp: '608 101 670',
    'ploutbnd-car': '689 899 460', 'ploutbnd-gls': '639 337 055', techmobile: '689 253 220' });
});

test('Maestros se escala con su formulario de IOP Support: sin los pasos, solo el ticket de Remedy creado, como «MAE: INC…»', () => {
  const m = dest('maestros');
  assert.equal(byForm(m), true);
  assert.equal(m.form, 'https://apps.inditex.com/iopsupport/web/catalog/helix/13711');
  assert.deepEqual(DESTINATIONS.filter(byForm).map((d) => d.id), ['maestros', 'teleco'], 'Maestros (con formulario) y Teleco');
  assert.deepEqual(formTicketCheck(m, ' inc000027778368 '), { ok: true, value: 'INC000027778368', vendor: 'ITS: MAE: INC000027778368' });
  assert.deepEqual(formTicketCheck(m, ''), { ok: false, text: 'Escribe el ticket de Remedy que has creado.' });
  for (const bad of ['SISUPAC-1', 'INC123', 'INC000027778368 INC000027778369']) assert.equal(formTicketCheck(m, bad).ok, false, bad);
  assert.deepEqual(resultTicket({ mode: 'escalate', dest: 'maestros', formTicket: 'INC000027778368' }, DESTINATIONS), { ticket: 'INC000027778368', sample: false });
  assert.equal(missing(2, { dest: 'maestros' }), null);   // desde «A quién», sin más pasos
});

test('SGA y Ambas (salvo ERA), críticas o muy importantes: el grupo de escalado en Teams, con su nombre y quién va como mínimo', () => {
  const issue = { id: 'INC000027698079' };
  const group = (v) => escalationGroup({ mode: 'escalate', ...v }, DESTINATIONS, issue, 'WOSPAC-1234');
  const high = group({ dest: 'wospac', jiraPriority: 'HIGH' });
  assert.equal(high.name, 'N3 - EPAC - WOSPAC-1234 - INC000027698079');
  assert.deepEqual(high.people, ['Un miembro del equipo de desarrollo N3: el que conteste al teléfono', 'José Manuel Ferro Gorís', 'Emilio José Rocha Souto', 'Javier Varela González', 'Rubén Muiño',
    'El técnico o técnicos de soporte que vayan a tratar la incidencia']);
  // crítica: también Vanessa González; en EWMS, también Ismael Bralo
  const ewms = group({ dest: 'sgaewmsap', jiraPriority: 'CRITICAL' });
  assert.equal(ewms.name, 'N3 - EWMS - WOSPAC-1234 - INC000027698079');
  assert.ok(ewms.people.includes('Vanessa González Fernández (por ser crítica)') && ewms.people.at(-1) === 'Ismael Bralo (por ser de EWMS)');
  assert.ok(group({ dest: 'wospac', jiraPriority: 'BLOCKER' }).people.some((p) => p.startsWith('Vanessa')));
  assert.equal(group({ dest: 'fleetmngr', jiraPriority: 'HIGH' }).name, 'N3 - Fleet Manager - WOSPAC-1234 - INC000027698079');   // Ambas
  // no: Importante, ERA (va como SISU), SISU, N2 o al unir
  for (const v of [{ dest: 'wospac', jiraPriority: 'MEDIUM' }, { dest: 'era', jiraPriority: 'CRITICAL' }, { dest: 'sisupac', jiraPriority: 'CRITICAL' }, { dest: 'returns', jiraPriority: 'CRITICAL' }, { mode: 'link', dest: 'wospac', jiraPriority: 'CRITICAL' }]) {
    assert.equal(group(v), null, JSON.stringify(v));
  }
});

test('una vez escalada: Remedy, Pendiente por Acc. de proveedor externo, con el nº de ticket de proveedor externo y su etiqueta', () => {
  const vendor = (v, ticket, found) => vendorTicketOf({ mode: 'escalate', ...v }, DESTINATIONS, ticket, found);
  assert.equal(vendor({ dest: 'sisupac' }, 'SISUPAC-1234'), 'ITD: SISUPAC-1234');            // N3
  assert.equal(vendor({ dest: 'wospac' }, 'WOSPAC-9'), 'ITD: WOSPAC-9');
  assert.equal(vendor({ dest: 'returns' }, 'ITSMECOM-1'), 'RTR: ITSMECOM-1');               // N2 Returns
  assert.equal(vendor({ dest: 'courier' }, 'ITSMECOM-2'), 'TEC: ITSMECOM-2');               // TEC
  for (const d of ['stock', 'aftersales', 'commitment', 'delivery', 'experiencias', 'ffmdata']) assert.equal(vendor({ dest: d }, 'ITSMECOM-3'), 'ITS: ITSMECOM-3', d);
  assert.equal(vendor({ dest: 'maestros', formTicket: 'INC000027778368' }), 'ITS: MAE: INC000027778368');
  assert.equal(vendor({ dest: 'teleco', formTicket: 'INC000027778368' }), 'teleco: INC000027778368');
  assert.equal(vendor({ dest: 'as400' }), 'ITS: AS4');
  assert.equal(vendor({ dest: 'operaciones' }), '');
  // al unir: la etiqueta del escalado al que se une
  assert.equal(vendorTicketOf({ mode: 'link' }, DESTINATIONS, 'ITSMECOM-5', [{ ticket: 'ITSMECOM-5', dest: 'returns' }]), 'RTR: ITSMECOM-5');
  assert.equal(vendorTicketOf({ mode: 'link' }, DESTINATIONS, 'SISUPAC-9211'), 'ITD: SISUPAC-9211');
  assert.equal(vendorTicketOf({ mode: 'link' }, DESTINATIONS, 'INC000027778368'), '');
  // Pendiente, salvo la Resuelta por la causa raíz
  assert.deepEqual(remedyUpdate({ mode: 'escalate', dest: 'sisupac' }, DESTINATIONS, 'SISUPAC-1', false), { pending: true, reason: 'Acc. de proveedor externo', vendor: 'ITD: SISUPAC-1' });
  assert.equal(remedyUpdate({ mode: 'escalate', dest: 'sisupac' }, DESTINATIONS, 'SISUPAC-1', true).pending, false);
});

test('escalado al que unirse: SIA recomienda uno solo y solo con confianza (centro y resumen, o módulo y dos palabras), y si destaca', () => {
  const t = (ticket, why) => ({ ticket, why });
  assert.deepEqual(recommendTicket([t('A-1', ['Mismo centro', 'Resumen parecido (rfid)']), t('A-2', ['Mismo centro'])]), { ticket: 'A-1', reasons: ['Mismo centro', 'Resumen parecido (rfid)'] });
  assert.equal(recommendTicket([t('A-1', ['Mismo módulo', 'Resumen parecido (lentitud, rfid)'])]).ticket, 'A-1');
  // sin confianza: solo el centro, una palabra en otro centro, o el módulo con una palabra
  assert.equal(recommendTicket([t('A-1', ['Mismo centro']), t('A-2', ['Resumen parecido (lentitud)'])]), null);
  assert.equal(recommendTicket([t('A-1', ['Mismo módulo', 'Resumen parecido (rfid)'])]), null);
  // empatados: ninguno
  assert.equal(recommendTicket([t('A-1', ['Mismo centro', 'Resumen parecido (rfid)']), t('A-2', ['Mismo centro', 'Resumen parecido (lentitud)'])]), null);
  assert.equal(recommendTicket([]), null);
});

test('segunda revisión: lo abierto en el proyecto elegido, de todos los centros, sea de SISU o de SGA', () => {
  assert.deepEqual(reviewScope({ sisu: true, center: '100814' }, dest('sisubckstk')), { project: 'SISUBCKSTK', team: '' });
  assert.deepEqual(reviewScope({ sisu: false, center: '100537' }, dest('sgaewmsap')), { project: 'SGAEWMSAP', team: '' });
  assert.deepEqual(reviewScope({ sisu: false }, dest('returns')), { project: 'ITSMECOM', team: 'jsdsoportereturns' });   // ITSMECOM: su equipo
  assert.equal(reviewScope({}, dest('as400')), null);   // no abre Jira
  // el borrador se retoma también en la segunda revisión
  assert.equal(resumeStep({ mode: 'escalate', dest: 'sisupac', step: String(REVIEW) }, CTX), REVIEW);
  assert.equal(resumeStep({ mode: 'escalate', step: String(REVIEW) }, CTX), 2);   // sin destino, a «A quién»
});
