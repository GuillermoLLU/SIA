import { test } from 'node:test';
import assert from 'node:assert/strict';
import { conexionDe } from '../conexion.js';
import { ENTORNO } from './constantes.js';

for (const url of ['https://abc.supabase.co', 'https://abc.supabase.co/', 'https://a-1.test:1', 'https://a.test:65535', 'https://a', `https://${'a'.repeat(253)}`]) {
  test(`la dirección ${url.slice(0, 30)} (${url.length}) vale`, () => {
    assert.deepEqual(conexionDe({ ...ENTORNO, SIA_SUPABASE_URL: url }), { url, clave: ENTORNO.SIA_SUPABASE_KEY });
  });
}

for (const url of ['http://abc.supabase.co', 'abc.supabase.co', 'https://', 'https:///', 'https://a/b', 'https://a//', 'https://u@a', 'https://a:', 'https://a:x', 'https://a:123456', 'https://a:1:2', 'https://a b', 'https://a?x', 'https://a#x', 'https://ñ', 'xhttps://a', 'https://a\n', `https://${'a'.repeat(254)}`]) {
  test(`la dirección ${JSON.stringify(url.slice(0, 30))} (${url.length}) no vale`, () => {
    assert.throws(() => conexionDe({ ...ENTORNO, SIA_SUPABASE_URL: url }), { message: 'SIA_SUPABASE_URL no vale: es la dirección https:// del proyecto, sin ruta' });
  });
}

for (const clave of ['!', '~', 'x'.repeat(1000)]) {
  test(`la clave ${clave.slice(0, 20)} (${clave.length}) vale`, () => {
    assert.equal(conexionDe({ ...ENTORNO, SIA_SUPABASE_KEY: clave }).clave, clave);
  });
}

for (const clave of ['a b', ' a', 'a ', 'ñ', 'a\n', '\u007f', 'x'.repeat(1001)]) {
  test(`la clave ${JSON.stringify(clave.slice(0, 20))} (${clave.length}) no vale`, () => {
    assert.throws(() => conexionDe({ ...ENTORNO, SIA_SUPABASE_KEY: clave }), { message: 'SIA_SUPABASE_KEY no vale: de 1 a 1000 letras, números o símbolos, sin espacios ni tildes' });
  });
}

for (const variable of ['SIA_SUPABASE_URL', 'SIA_SUPABASE_KEY']) {
  for (const valor of [undefined, '', '  ']) {
    test(`${variable} ${JSON.stringify(valor)}: falta`, () => {
      assert.throws(() => conexionDe({ ...ENTORNO, [variable]: valor }), { message: `falta ${variable} en el entorno` });
    });
  }
}
