import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createKnowledge } from './service.js';
import { groupId } from './groups.js';

const SOP = '00000000-0000-0000-0000-0000000000b1';
const setup = ({ withBase = true, power = true } = {}) => {
  const calls = [];
  const platform = {
    async rpc(jwt, fn, args) {
      calls.push([fn, args]);
      if (fn === 'platform_list_bases') return withBase ? [{ id: SOP, name: 'Soporte' }] : [];
      if (fn === 'platform_base_access') return withBase && power ? [{ id: SOP, url: 'https://s.supabase.co', publishable_key: 'pk-s', power_key: 'poder-s' }] : [];
      return null;
    },
  };
  const readGroups = async () => {
    return [{ token: 'tok-n2', name: 'Nivel 2' }, { token: 'tok-n1', name: 'Nivel 1' }];
  };
  return { calls, knowledge: createKnowledge({ platform, readGroups }) };
};

test('base: con sus proyectos { id, name } y sin un solo token', async () => {
  const { knowledge } = setup();
  const base = await knowledge.base('jwt');
  assert.deepEqual([base.name, base.groups.map((g) => g.name)], ['Soporte', ['Nivel 1', 'Nivel 2']]);
  assert.ok(!JSON.stringify(base).includes('tok-') && !JSON.stringify(base).includes('poder-s'));
  assert.equal(await setup({ withBase: false }).knowledge.base('jwt'), null, 'sin base: null');
  assert.equal((await setup({ power: false }).knowledge.base('jwt')).groups, null, 'sin su clave: sin proyectos');
});

test('setProjects: de ids a nombre y token; a la base solo lo marcado', async () => {
  const { calls, knowledge } = setup();
  await knowledge.setProjects('jwt', 'u1', [groupId('tok-n1')]);
  assert.deepEqual(calls.at(-1), ['platform_set_knowledge', { p_user: 'u1', p_base: SOP, p_groups: [{ name: 'Nivel 1', token: 'tok-n1' }] }]);
  await assert.rejects(knowledge.setProjects('jwt', 'u1', ['otro']), { status: 409 });
  await assert.rejects(setup({ power: false }).knowledge.setProjects('jwt', 'u1', []), { status: 400 }, 'sin la clave del dueño no se asigna');
});
