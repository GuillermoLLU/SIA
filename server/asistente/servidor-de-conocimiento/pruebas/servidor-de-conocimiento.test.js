import { test } from 'node:test';
import assert from 'node:assert/strict';
import { crearServidorDeConocimiento } from '../servidor-de-conocimiento.js';
import { BASE, SIA } from './constantes.js';

test('el servidor con los proyectos del chat y la conexión de la base en su entorno', () => {
  assert.deepEqual(crearServidorDeConocimiento(SIA)([1, 2], BASE), {
    knowledge: {
      command: '/app/node',
      args: ['/app/mcp/index.js'],
      env: { ELECTRON_RUN_AS_NODE: '1', SIA_ALLOWED_PROJECTS: '1,2', SIA_SUPABASE_URL: 'https://base.test', SIA_SUPABASE_KEY: 'publica', SIA_ACCESS_TOKENS: 'uno,dos' },
    },
  });
});

for (const [proyectos, dichos] of [[[], ''], [[7], '7']]) {
  test(`con los proyectos ${JSON.stringify(proyectos)}`, () => {
    assert.equal(crearServidorDeConocimiento(SIA)(proyectos, BASE).knowledge.env.SIA_ALLOWED_PROJECTS, dichos);
  });
}

for (const [tokens, dichos] of [[[], ''], [['uno'], 'uno'], [['uno', 'con,coma', ''], 'uno']]) {
  test(`con los tokens ${JSON.stringify(tokens)}`, () => {
    assert.equal(crearServidorDeConocimiento(SIA)([1], { ...BASE, tokens }).knowledge.env.SIA_ACCESS_TOKENS, dichos);
  });
}

test('sin base, ninguno', () => assert.equal(crearServidorDeConocimiento(SIA)([1], null), null));
