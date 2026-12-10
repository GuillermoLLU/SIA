import { test } from 'node:test';
import assert from 'node:assert/strict';
import { conexionesDe } from '../conexiones.js';
import { ENTORNO } from './constantes.js';

test('el origen y el destino, cada uno con su clave', () => {
  assert.deepEqual(conexionesDe(ENTORNO), { origen: { url: 'https://origen.test', clave: 'a' }, destino: { url: 'https://destino.test', clave: 'b' } });
});

for (const [origen, destino] of [['https://x.test', 'https://x.test'], ['https://x.test/', 'https://x.test'], ['https://x.test', 'https://x.test/']]) {
  test(`${origen} y ${destino} son la misma base`, () => {
    assert.throws(() => conexionesDe({ ...ENTORNO, SRC_SUPABASE_URL: origen, SIA_SUPABASE_URL: destino }), { message: 'origen y destino son la misma base' });
  });
}

for (const url of ['https://a-1.test:1', 'https://a.test:65535', 'https://a', `https://${'a'.repeat(253)}`]) {
  test(`la dirección ${url.slice(0, 30)} (${url.length}) vale`, () => {
    assert.equal(conexionesDe({ ...ENTORNO, SRC_SUPABASE_URL: url }).origen.url, url);
  });
}

for (const url of ['http://abc.supabase.co', 'abc.supabase.co', 'https://', 'https:///', 'https://a/b', 'https://a//', 'https://u@a', 'https://a:', 'https://a:x', 'https://a:123456', 'https://a:1:2', 'https://a b', 'https://a?x', 'https://a#x', 'https://ñ', 'xhttps://a', 'https://a\n', `https://${'a'.repeat(254)}`]) {
  test(`la dirección ${JSON.stringify(url.slice(0, 30))} (${url.length}) no vale`, () => {
    assert.throws(() => conexionesDe({ ...ENTORNO, SRC_SUPABASE_URL: url }), { message: 'SRC_SUPABASE_URL no vale: es la dirección https:// del proyecto, sin ruta' });
  });
}

for (const clave of ['!', '~', 'x'.repeat(1000)]) {
  test(`la clave ${clave.slice(0, 20)} (${clave.length}) vale`, () => {
    assert.equal(conexionesDe({ ...ENTORNO, SIA_SUPABASE_KEY: clave }).destino.clave, clave);
  });
}

for (const clave of ['a b', ' a', 'a ', 'ñ', 'a\n', '\u007f', 'x'.repeat(1001)]) {
  test(`la clave ${JSON.stringify(clave.slice(0, 20))} (${clave.length}) no vale`, () => {
    assert.throws(() => conexionesDe({ ...ENTORNO, SIA_SUPABASE_KEY: clave }), { message: 'SIA_SUPABASE_KEY no vale: de 1 a 1000 letras, números o símbolos, sin espacios ni tildes' });
  });
}

for (const variable of ['SRC_SUPABASE_URL', 'SRC_SUPABASE_KEY', 'SIA_SUPABASE_URL', 'SIA_SUPABASE_KEY']) {
  for (const valor of [undefined, '', '  ']) {
    test(`${variable} ${JSON.stringify(valor)}: falta`, () => {
      assert.throws(() => conexionesDe({ ...ENTORNO, [variable]: valor }), { message: `falta ${variable} en el entorno` });
    });
  }
}
