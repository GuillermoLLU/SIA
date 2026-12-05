import { test } from 'node:test';
import assert from 'node:assert/strict';
import { pedir } from '../../../shared/pruebas/ayudantes.js';
import { plataformaFalsa, servirComo } from '../../compartido/pruebas/ayudantes.js';
import { REGLA_NUEVA } from '../../compartido/pruebas/constantes.js';
import { rutaBorrarRegla } from '../rutas.js';

test('borra la regla en la base', async (t) => {
  const platform = plataformaFalsa();
  assert.deepEqual([await pedir(`${await servirComo(t, rutaBorrarRegla(platform))}/rules/${REGLA_NUEVA}`, 'DELETE'), platform.llamadas], [{ status: 200, body: { ok: true } }, [['jwt-de-ana', 'platform_delete_rule', { p_rule: REGLA_NUEVA }]]]);
});

test('una regla que no es un id no llega a la base', async (t) => {
  const platform = plataformaFalsa();
  assert.deepEqual([await pedir(`${await servirComo(t, rutaBorrarRegla(platform))}/rules/basic`, 'DELETE'), platform.llamadas], [{ status: 404, body: { error: 'no encontrado' } }, []]);
});

test('si la base no la deja, dice por qué', async (t) => {
  const url = await servirComo(t, rutaBorrarRegla(plataformaFalsa({ platform_delete_rule: () => Promise.reject(Object.assign(new Error('La regla básica no se borra.'), { status: 400 })) })));
  assert.deepEqual(await pedir(`${url}/rules/${REGLA_NUEVA}`, 'DELETE'), { status: 400, body: { error: 'La regla básica no se borra.' } });
});
