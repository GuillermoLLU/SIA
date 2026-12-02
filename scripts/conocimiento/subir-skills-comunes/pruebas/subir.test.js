import { test } from 'node:test';
import assert from 'node:assert/strict';
import { subirSkill } from '../subir.js';
import { baseQueApunta } from './ayudantes.js';
import { DEMO } from './constantes.js';

test('da de alta o cambia la skill y pone sus ficheros de cero', async () => {
  const base = baseQueApunta();
  await subirSkill(base, DEMO);
  const [[tabla, accion, { updated_at: cuando, ...ficha }], ...resto] = base.pasos;
  assert.deepEqual([tabla, accion, ficha], ['skills', 'upsert', { id: 'demo', label: 'Demo', description: '', category: '', version: '1.2.3', enabled: true }]);
  assert.ok(Math.abs(Date.parse(cuando) - Date.now()) < 5000);
  assert.deepEqual(resto, [['skill_files', 'delete', 'skill_id', 'demo'], ['skill_files', 'insert', [{ skill_id: 'demo', path: 'SKILL.md', content: DEMO.ficheros[0].content }, { skill_id: 'demo', path: 'phases/01.md', content: 'fase 1' }]]]);
});

for (const ficheros of [[], [{ path: 'phases/SKILL.md', content: 'a' }]]) {
  test(`sin SKILL.md (${ficheros.length} ficheros) no toca la base`, async () => {
    const base = baseQueApunta();
    await assert.rejects(subirSkill(base, { id: 'demo', ficheros }), { message: 'sin SKILL.md, omitida' });
    assert.deepEqual(base.pasos, []);
  });
}

for (const [fallaEn, pasos] of [['skills upsert', 1], ['skill_files delete', 2], ['skill_files insert', 3]]) {
  test(`si falla ${fallaEn}, da su motivo y no sigue`, async () => {
    const base = baseQueApunta(fallaEn);
    await assert.rejects(subirSkill(base, DEMO), { message: 'no deja' });
    assert.equal(base.pasos.length, pasos);
  });
}
