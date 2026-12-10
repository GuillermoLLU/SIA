import { test } from 'node:test';
import assert from 'node:assert/strict';
import { conexionDelChat } from '../conexion-del-chat.js';
import { ACCESO, ENTORNO } from './constantes.js';

test('la base con sus tokens y los proyectos del chat', () => {
  assert.deepEqual(conexionDelChat(ENTORNO), { acceso: ACCESO, proyectos: [7, 8] });
});

test('sin nada en el entorno no hay base ni proyectos', () => {
  assert.deepEqual(conexionDelChat({}), { acceso: null, proyectos: [] });
});

for (const [variable, esperado] of [['SIA_SUPABASE_URL', { acceso: null, proyectos: [7, 8] }], ['SIA_SUPABASE_KEY', { acceso: null, proyectos: [7, 8] }], ['SIA_ACCESS_TOKENS', { acceso: { ...ACCESO, headers: {} }, proyectos: [7, 8] }], ['SIA_ALLOWED_PROJECTS', { acceso: ACCESO, proyectos: [] }]]) {
  test(`sin ${variable} en el entorno`, () => {
    assert.deepEqual(conexionDelChat({ ...ENTORNO, [variable]: undefined }), esperado);
  });
}

for (const url of ['https://a', 'https://a-1.test:1', 'https://a.test:65535', `https://${'a'.repeat(253)}`]) {
  test(`la dirección ${url.slice(0, 30)} (${url.length}) vale`, () => {
    assert.equal(conexionDelChat({ ...ENTORNO, SIA_SUPABASE_URL: url }).acceso.url, url);
  });
}

for (const url of ['', 'http://abc.supabase.co', 'abc.supabase.co', 'https://', 'https://a/', 'https://a/b', 'https://u@a', 'https://a:', 'https://a:x', 'https://a:123456', 'https://a:1:2', 'https://a b', 'https://a?x', 'https://ñ', 'xhttps://a', 'https://a\n', `https://${'a'.repeat(254)}`]) {
  test(`con la dirección ${JSON.stringify(url.slice(0, 30))} (${url.length}) no hay base`, () => {
    assert.equal(conexionDelChat({ ...ENTORNO, SIA_SUPABASE_URL: url }).acceso, null);
  });
}

for (const clave of ['!', '~', 'x'.repeat(1000)]) {
  test(`la clave ${clave.slice(0, 20)} (${clave.length}) vale`, () => {
    assert.equal(conexionDelChat({ ...ENTORNO, SIA_SUPABASE_KEY: clave }).acceso.clave, clave);
  });
}

for (const clave of ['', 'a b', ' a', 'a ', 'ñ', 'a\n', '\u007f', 'x'.repeat(1001)]) {
  test(`con la clave ${JSON.stringify(clave.slice(0, 20))} (${clave.length}) no hay base`, () => {
    assert.equal(conexionDelChat({ ...ENTORNO, SIA_SUPABASE_KEY: clave }).acceso, null);
  });
}

for (const [tokens, headers] of [['', {}], [',', {}], ['uno', { 'x-sia-tokens': 'uno' }], [' uno , dos ', { 'x-sia-tokens': 'uno,dos' }], ['uno,,dos', { 'x-sia-tokens': 'uno,dos' }], ['uno,d os,ñ', { 'x-sia-tokens': 'uno' }], ['!,~', { 'x-sia-tokens': '!,~' }], ['\u007f', {}], ['x'.repeat(1000), { 'x-sia-tokens': 'x'.repeat(1000) }], ['x'.repeat(1001), {}]]) {
  test(`los tokens ${JSON.stringify(tokens.slice(0, 20))} (${tokens.length}) dan ${JSON.stringify(headers).slice(0, 40)}`, () => {
    assert.deepEqual(conexionDelChat({ ...ENTORNO, SIA_ACCESS_TOKENS: tokens }).acceso.headers, headers);
  });
}

for (const [proyectos, quedan] of [['', []], ['7', [7]], [' 7 , 8 ', [7, 8]], ['7,,8', [7, 8]], ['1,999999999999999', [1, 999999999999999]], ['0,-1,1.5,a,07,1000000000000000,7x,x7', []], ['7\n8', []]]) {
  test(`los proyectos ${JSON.stringify(proyectos)} dan ${JSON.stringify(quedan)}`, () => {
    assert.deepEqual(conexionDelChat({ ...ENTORNO, SIA_ALLOWED_PROJECTS: proyectos }).proyectos, quedan);
  });
}
