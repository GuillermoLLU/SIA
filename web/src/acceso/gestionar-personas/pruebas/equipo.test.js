import { test } from 'node:test';
import assert from 'node:assert/strict';
import { alternada, borradorDe, cambiosDe, chipsDeFiltro, conRegla, conRol, conVista, filtroValido, hayCambios, nombreDeRol, pideClaveNueva, proyectosDe, reglaDe } from '../ayudantes-equipo.js';
import { idsDeLista, personaDePrueba } from './ayudantes.js';
import { REGLAS_DE_SERIE_DETRAS } from './constantes.js';

test('los proyectos de una persona, de todas sus bases', () => {
  assert.deepEqual(proyectosDe(personaDePrueba()), ['g1', 'g2']);
  assert.deepEqual(proyectosDe(personaDePrueba({ knowledge: [] })), []);
});

test('filtros: los fijos y uno por rol; el de un rol que ya no existe vuelve a todas', () => {
  const roles = [{ id: 'r1', name: 'Agente' }];
  assert.deepEqual(chipsDeFiltro(roles), [['all', 'Todas'], ['r1', 'Agente'], ['custom', 'Personalizado'], ['none', 'Sin conocimiento'], ['off', 'Desactivadas']]);
  for (const filtro of ['all', 'custom', 'none', 'off', 'r1']) assert.equal(filtroValido(filtro, roles), filtro);
  assert.equal(filtroValido('r9', roles), 'all');
  assert.equal(filtroValido('r1', [...roles, { id: 'r2', name: 'Otro' }]), 'r1');
});

test('la lista: por filtro (desactivadas, sin conocimiento, personalizadas, por rol) y por nombre o email', () => {
  const gente = [personaDePrueba(), personaDePrueba({ id: 'u2', name: 'Luis', email: 'luis@x.com', role_id: null, active: false, knowledge: [] })];
  assert.deepEqual(idsDeLista(gente, 'all', ''), ['u1', 'u2']);
  assert.deepEqual(idsDeLista(gente, 'off', ''), ['u2']);
  assert.deepEqual(idsDeLista(gente, 'none', ''), ['u2']);
  assert.deepEqual(idsDeLista(gente, 'custom', ''), ['u2']);
  assert.deepEqual(idsDeLista(gente, 'r1', ''), ['u1']);
  assert.deepEqual(idsDeLista(gente, 'r2', ''), []);
  assert.deepEqual(idsDeLista(gente, 'all', 'lu'), ['u2']);
  assert.deepEqual(idsDeLista(gente, 'all', 'ana@'), ['u1']);
  assert.deepEqual(idsDeLista(gente, 'all', 'lópez'), ['u1']);
});

test('el nombre del rol, o «Personalizado»; dar o quitar de una lista', () => {
  const roles = [{ id: 'r1', name: 'Agente' }];
  assert.equal(nombreDeRol(roles, personaDePrueba()), 'Agente');
  assert.equal(nombreDeRol(roles, personaDePrueba({ role_id: null })), 'Personalizado');
  assert.deepEqual(alternada(['a', 'b'], 'a'), ['b']);
  assert.deepEqual(alternada(['a'], 'b'), ['a', 'b']);
});

test('la regla de cada cual o, sin ella o borrada, la de serie esté donde esté', () => {
  assert.equal(reglaDe(REGLAS_DE_SERIE_DETRAS, { rule_id: 'r-u' }).label, 'Urgencias');
  assert.equal(reglaDe(REGLAS_DE_SERIE_DETRAS, { rule_id: null }).label, 'Regla básica');
  assert.equal(reglaDe(REGLAS_DE_SERIE_DETRAS, { rule_id: 'r-borrada' }).label, 'Regla básica');
  assert.equal(reglaDe([], { rule_id: null }), undefined);
});

test('el borrador: elegir rol trae sus vistas y su regla; tocar una vista o la regla lo deja personalizado', () => {
  const borrador = borradorDe(personaDePrueba({ active: false }));
  assert.deepEqual(borrador, { role_id: 'r1', views: ['issues'], rule_id: null, active: false, kn: ['g1', 'g2'] });
  const rol = { id: 'r2', views: ['lab'], rule_id: 'x' };
  assert.deepEqual(conRol(borrador, rol), { ...borrador, role_id: 'r2', views: ['lab'], rule_id: 'x' });
  assert.notEqual(conRol(borrador, rol).views, rol.views);
  assert.deepEqual(conVista(borrador, 'lab'), { ...borrador, role_id: null, views: ['issues', 'lab'] });
  assert.deepEqual(conRegla(borrador, 'r-u'), { ...borrador, role_id: null, rule_id: 'r-u' });
  const original = personaDePrueba();
  borradorDe(original).views.push('lab');
  assert.deepEqual(original.views, ['issues']);
});

test('los cambios: solo lo que cambia, de una vez', () => {
  const conRolGuardado = personaDePrueba();
  const borrador = borradorDe(conRolGuardado);
  assert.deepEqual(cambiosDe(conRolGuardado, borrador, REGLAS_DE_SERIE_DETRAS), { user: null, projects: null });
  assert.equal(hayCambios(cambiosDe(conRolGuardado, borrador, REGLAS_DE_SERIE_DETRAS)), false);
  assert.deepEqual(cambiosDe(conRolGuardado, conRol(borrador, { id: 'r2', views: ['lab'], rule_id: null }), REGLAS_DE_SERIE_DETRAS), { user: { role: 'r2' }, projects: null });
  assert.deepEqual(cambiosDe(conRolGuardado, conVista(borrador, 'lab'), REGLAS_DE_SERIE_DETRAS), { user: { views: ['issues', 'lab'], rule: 'r-b' }, projects: null });
  assert.deepEqual(cambiosDe(conRolGuardado, { ...borrador, active: false, kn: ['g2'] }, REGLAS_DE_SERIE_DETRAS), { user: { active: false }, projects: ['g2'] });
  assert.equal(hayCambios({ user: null, projects: [] }), true);
  assert.equal(hayCambios({ user: { active: true }, projects: null }), true);
  const personalizada = personaDePrueba({ role_id: null, views: ['issues'], rule_id: 'r-b' });
  const suyo = borradorDe(personalizada);
  assert.deepEqual(cambiosDe(personalizada, conRegla(suyo, 'r-u'), REGLAS_DE_SERIE_DETRAS), { user: { rule: 'r-u' }, projects: null });
  assert.deepEqual(cambiosDe(personalizada, conVista(suyo, 'issues'), REGLAS_DE_SERIE_DETRAS), { user: { views: [] }, projects: null });
  assert.deepEqual(cambiosDe(personalizada, conVista(conVista(suyo, 'lab'), 'issues'), REGLAS_DE_SERIE_DETRAS), { user: { views: ['lab'] }, projects: null });
  assert.deepEqual(cambiosDe(personalizada, { ...suyo, kn: ['g2', 'g1'] }, REGLAS_DE_SERIE_DETRAS), { user: null, projects: null });
  assert.deepEqual(cambiosDe(personalizada, { ...suyo, kn: ['g1', 'g3'] }, REGLAS_DE_SERIE_DETRAS), { user: null, projects: ['g1', 'g3'] });
  assert.deepEqual(cambiosDe(personalizada, conVista(suyo, 'lab'), []), { user: { views: ['issues', 'lab'] }, projects: null });
});

test('pide contraseña nueva mientras su campo está abierto, aunque esté vacío', () => {
  assert.deepEqual([{}, { pw: null }, { pw: '' }, { pw: 'clave-1' }].map(pideClaveNueva), [false, false, true, true]);
});
