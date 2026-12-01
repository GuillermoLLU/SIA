import { test } from 'node:test';
import assert from 'node:assert/strict';
import { alternada, borradorDe, cambiosDe, chipsDeFiltro, conRegla, conRol, conVista, filasDeLista, filtroValido, hayCambios, nombreDeRol, proyectosDe, reglaDe } from '../ayudantes-equipo.js';

const persona = (cambios) => ({ id: 'u1', name: 'Ana López', email: 'ana@x.com', active: true, role_id: 'r1', views: ['issues'], rule_id: null, knowledge: [{ groups: [{ id: 'g1' }] }, { groups: [{ id: 'g2' }] }], ...cambios });
const REGLAS = [{ id: 'r-u', label: 'Urgencias', builtin: false }, { id: 'r-b', label: 'Regla básica', builtin: true }];

test('los proyectos de una persona, de todas sus bases', () => {
  assert.deepEqual(proyectosDe(persona()), ['g1', 'g2']);
  assert.deepEqual(proyectosDe(persona({ knowledge: [] })), []);
});

test('filtros: los fijos y uno por rol; el de un rol que ya no existe vuelve a todas', () => {
  const roles = [{ id: 'r1', name: 'Agente' }];
  assert.deepEqual(chipsDeFiltro(roles), [['all', 'Todas'], ['r1', 'Agente'], ['custom', 'Personalizado'], ['none', 'Sin conocimiento'], ['off', 'Desactivadas']]);
  for (const filtro of ['all', 'custom', 'none', 'off', 'r1']) assert.equal(filtroValido(filtro, roles), filtro);
  assert.equal(filtroValido('r9', roles), 'all');
  assert.equal(filtroValido('r1', [...roles, { id: 'r2', name: 'Otro' }]), 'r1');
});

test('la lista: por filtro (desactivadas, sin conocimiento, personalizadas, por rol) y por nombre o email', () => {
  const gente = [persona(), persona({ id: 'u2', name: 'Luis', email: 'luis@x.com', role_id: null, active: false, knowledge: [] })];
  const ids = (filtro, consulta) => filasDeLista(gente, filtro, consulta).map((p) => p.id);
  assert.deepEqual(ids('all', ''), ['u1', 'u2']);
  assert.deepEqual(ids('off', ''), ['u2']);
  assert.deepEqual(ids('none', ''), ['u2']);
  assert.deepEqual(ids('custom', ''), ['u2']);
  assert.deepEqual(ids('r1', ''), ['u1']);
  assert.deepEqual(ids('r2', ''), []);
  assert.deepEqual(ids('all', 'lu'), ['u2']);
  assert.deepEqual(ids('all', 'ana@'), ['u1']);
  assert.deepEqual(ids('all', 'lópez'), ['u1']);
});

test('el nombre del rol, o «Personalizado»; dar o quitar de una lista', () => {
  const roles = [{ id: 'r1', name: 'Agente' }];
  assert.equal(nombreDeRol(roles, persona()), 'Agente');
  assert.equal(nombreDeRol(roles, persona({ role_id: null })), 'Personalizado');
  assert.deepEqual(alternada(['a', 'b'], 'a'), ['b']);
  assert.deepEqual(alternada(['a'], 'b'), ['a', 'b']);
});

test('la regla de cada cual o, sin ella o borrada, la de serie esté donde esté', () => {
  assert.equal(reglaDe(REGLAS, { rule_id: 'r-u' }).label, 'Urgencias');
  assert.equal(reglaDe(REGLAS, { rule_id: null }).label, 'Regla básica');
  assert.equal(reglaDe(REGLAS, { rule_id: 'r-borrada' }).label, 'Regla básica');
  assert.equal(reglaDe([], { rule_id: null }), undefined);
});

test('el borrador: elegir rol trae sus vistas y su regla; tocar una vista o la regla lo deja personalizado', () => {
  const borrador = borradorDe(persona({ active: false }));
  assert.deepEqual(borrador, { role_id: 'r1', views: ['issues'], rule_id: null, active: false, kn: ['g1', 'g2'] });
  const rol = { id: 'r2', views: ['lab'], rule_id: 'x' };
  assert.deepEqual(conRol(borrador, rol), { ...borrador, role_id: 'r2', views: ['lab'], rule_id: 'x' });
  assert.notEqual(conRol(borrador, rol).views, rol.views);
  assert.deepEqual(conVista(borrador, 'lab'), { ...borrador, role_id: null, views: ['issues', 'lab'] });
  assert.deepEqual(conRegla(borrador, 'r-u'), { ...borrador, role_id: null, rule_id: 'r-u' });
  const original = persona();
  borradorDe(original).views.push('lab');
  assert.deepEqual(original.views, ['issues']);
});

test('los cambios: solo lo que cambia, de una vez', () => {
  const conRolGuardado = persona();
  const borrador = borradorDe(conRolGuardado);
  assert.deepEqual(cambiosDe(conRolGuardado, borrador, REGLAS), { user: null, projects: null });
  assert.equal(hayCambios(cambiosDe(conRolGuardado, borrador, REGLAS)), false);
  assert.deepEqual(cambiosDe(conRolGuardado, conRol(borrador, { id: 'r2', views: ['lab'], rule_id: null }), REGLAS), { user: { role: 'r2' }, projects: null });
  assert.deepEqual(cambiosDe(conRolGuardado, conVista(borrador, 'lab'), REGLAS), { user: { views: ['issues', 'lab'], rule: 'r-b' }, projects: null });
  assert.deepEqual(cambiosDe(conRolGuardado, { ...borrador, active: false, kn: ['g2'] }, REGLAS), { user: { active: false }, projects: ['g2'] });
  assert.equal(hayCambios({ user: null, projects: [] }), true);
  assert.equal(hayCambios({ user: { active: true }, projects: null }), true);
  const personalizada = persona({ role_id: null, views: ['issues'], rule_id: 'r-b' });
  const suyo = borradorDe(personalizada);
  assert.deepEqual(cambiosDe(personalizada, conRegla(suyo, 'r-u'), REGLAS), { user: { rule: 'r-u' }, projects: null });
  assert.deepEqual(cambiosDe(personalizada, conVista(suyo, 'issues'), REGLAS), { user: { views: [] }, projects: null });
  assert.deepEqual(cambiosDe(personalizada, conVista(conVista(suyo, 'lab'), 'issues'), REGLAS), { user: { views: ['lab'] }, projects: null });
  assert.deepEqual(cambiosDe(personalizada, { ...suyo, kn: ['g2', 'g1'] }, REGLAS), { user: null, projects: null });
  assert.deepEqual(cambiosDe(personalizada, { ...suyo, kn: ['g1', 'g3'] }, REGLAS), { user: null, projects: ['g1', 'g3'] });
  assert.deepEqual(cambiosDe(personalizada, conVista(suyo, 'lab'), []), { user: { views: ['issues', 'lab'] }, projects: null });
});
