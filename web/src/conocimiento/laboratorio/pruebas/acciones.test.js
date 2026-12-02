import { test } from 'node:test';
import assert from 'node:assert/strict';
import { asentar } from '../../../ui/pruebas/ayudantes-dom.js';
import { abrir, claves, enElCampo, entrar, escribir, estado, montar, pieza, pulsar, pulsarPestana, quitarPestana, retenida } from './ayudantes.js';
import { ABRIR, FICHEROS, HECHO, NO_DEJA } from './constantes.js';

test('guardar manda todos los ficheros como borrador, una sola vez aunque se pulse varias', async (t) => {
  const lenta = retenida(HECHO);
  const montado = montar(t, { rutas: { ...ABRIR, 'PUT /api/drafts/faq': lenta.ruta } });
  await entrar(montado, 1);
  escribir('# Otra');
  pieza('#lab-save').click();
  pieza('#lab-save').click();
  await lenta.soltar();
  const enviadas = montado.llamadas.filter(({ clave }) => clave.startsWith('PUT'));
  assert.deepEqual([enviadas.map(({ cuerpo }) => cuerpo), estado()], [[{ files: [FICHEROS[0], { path: 'SKILL.md', content: '# Otra' }] }], ['borrador guardado', 'lab-state']]);
  pieza('#lab-save').click();
  await asentar();
  assert.equal(claves(montado.llamadas).filter((clave) => clave.startsWith('PUT')).length, 2);
  await pulsar('#lab-delete');
  assert.equal(montado.vistos.at(-1)[1], 'Eliminar borrador');
});

test('lo escrito mientras se guarda sigue siendo un cambio sin guardar', async (t) => {
  const lenta = retenida(HECHO);
  const montado = montar(t, { rutas: { ...ABRIR, 'PUT /api/drafts/faq': lenta.ruta } });
  await entrar(montado, 1);
  pieza('#lab-save').click();
  escribir('uno');
  await lenta.soltar();
  assert.deepEqual([estado(), pieza('#lab-textarea').value], [['cambios sin guardar', 'lab-state dirty'], 'uno']);
});

test('lo escrito mientras se publica sigue siendo un cambio sin guardar, y volver lo pregunta', async (t) => {
  const lenta = retenida(HECHO);
  const montado = montar(t, { rutas: { ...ABRIR, 'POST /api/skills/publish': lenta.ruta }, respuestas: [true, false] });
  await entrar(montado, 1);
  await pulsar('#lab-publish');
  escribir('uno DOS');
  await lenta.soltar();
  assert.deepEqual([estado(), pieza('#lab-textarea').value], [['cambios sin guardar', 'lab-state dirty'], 'uno DOS']);
  await pulsar('#lab-back');
  assert.equal(montado.vistos.at(-1)[1], 'Cambios sin guardar');
});

test('si no se puede guardar, dice por qué, escapado, y deja lo escrito sin guardar', async (t) => {
  const montado = montar(t, { rutas: { ...ABRIR, 'PUT /api/drafts/faq': () => NO_DEJA } });
  await entrar(montado, 1);
  escribir('# Otra');
  await pulsar('#lab-save');
  assert.deepEqual([montado.vistos, estado(), pieza('#lab-textarea').value], [[['alert', 'No se pudo guardar', 'La base &lt;no&gt; deja']], ['cambios sin guardar', 'lab-state dirty'], '# Otra']);
});

test('publicar enseña qué va y adónde, lo manda y lo marca publicado', async (t) => {
  const montado = montar(t, { rutas: { ...ABRIR, 'POST /api/skills/publish': () => HECHO }, respuestas: [true] });
  await entrar(montado, 1);
  escribir('# <b>');
  await pulsar('#lab-publish');
  assert.deepEqual(montado.vistos, [['confirm', 'Publicar «faq»', 'Visibilidad: <strong>proyecto «SISU»</strong>. Llegará a quien corresponda en su siguiente chat.<pre> • phases/01.md (8 chars)\n • SKILL.md (5 chars)</pre>', 'Publicar']]);
  assert.deepEqual([montado.llamadas.at(-1).cuerpo, estado()], [{ id: 'faq', files: [FICHEROS[0], { path: 'SKILL.md', content: '# <b>' }], scope: 'h-sisu' }, ['publicada ✓', 'lab-state']]);
});

test('publicar una común lo dice y la manda sin proyecto', async (t) => {
  const montado = montar(t, { rutas: { ...ABRIR, 'POST /api/skills/publish': () => HECHO }, respuestas: [true] });
  await entrar(montado, 1);
  enElCampo('');
  await pulsar('#lab-publish');
  assert.deepEqual([montado.vistos[0][2].startsWith('Visibilidad: <strong>COMÚN (todo el equipo)</strong>.'), montado.llamadas.at(-1).cuerpo.scope], [true, null]);
});

test('publicar un borrador lo quita después, y entonces Eliminar ya es el de la publicada', async (t) => {
  const montado = montar(t, { rutas: { ...ABRIR, 'POST /api/skills/publish': () => HECHO, 'DELETE /api/drafts/prisa': () => HECHO }, respuestas: [true, false] });
  await entrar(montado, 0);
  await pulsar('#lab-publish');
  assert.deepEqual([claves(montado.llamadas).slice(-2), estado()[0]], [['POST /api/skills/publish', 'DELETE /api/drafts/prisa'], 'publicada ✓']);
  await pulsar('#lab-delete');
  assert.equal(montado.vistos.at(-1)[1], 'Eliminar skill publicada');
});

test('si se publica pero no se puede quitar su borrador, lo dice: sigue siendo un borrador, ya publicado', async (t) => {
  const montado = montar(t, { rutas: { ...ABRIR, 'POST /api/skills/publish': () => HECHO, 'DELETE /api/drafts/prisa': () => NO_DEJA }, respuestas: [true, false] });
  await entrar(montado, 0);
  await pulsar('#lab-publish');
  assert.deepEqual([montado.vistos.at(-1), estado()[0]], [['alert', 'Publicada, pero su borrador sigue', 'La base &lt;no&gt; deja'], 'publicada ✓']);
  await pulsar('#lab-delete');
  assert.equal(montado.vistos.at(-1)[1], 'Eliminar borrador');
});

test('si no se confirma, no publica', async (t) => {
  const montado = montar(t, { respuestas: [false] });
  await entrar(montado, 0);
  await pulsar('#lab-publish');
  assert.equal(claves(montado.llamadas).includes('POST /api/skills/publish'), false);
});

test('si no se puede publicar, dice por qué, deja lo escrito y no quita el borrador', async (t) => {
  const montado = montar(t, { rutas: { ...ABRIR, 'POST /api/skills/publish': () => NO_DEJA }, respuestas: [true] });
  await entrar(montado, 0);
  escribir('# Otra');
  await pulsar('#lab-publish');
  assert.deepEqual([montado.vistos.at(-1), estado(), claves(montado.llamadas).includes('DELETE /api/drafts/prisa')], [['alert', 'No se pudo publicar', 'La base &lt;no&gt; deja'], ['cambios sin guardar', 'lab-state dirty'], false]);
});

test('volver mientras se publica espera a que acabe, con su borrador quitado, y sale sin preguntar', async (t) => {
  const lenta = retenida(HECHO);
  const montado = montar(t, { rutas: { ...ABRIR, 'POST /api/skills/publish': lenta.ruta, 'DELETE /api/drafts/prisa': () => HECHO }, respuestas: [true] });
  await entrar(montado, 0);
  escribir('# Otra');
  await pulsar('#lab-publish');
  await pulsar('#lab-back');
  assert.deepEqual([pieza('#lab-work').hidden, montado.avisos], [false, ['abrir']]);
  await lenta.soltar();
  assert.deepEqual([claves(montado.llamadas).slice(-2), pieza('#lab-work').hidden, montado.avisos, montado.vistos.length], [['POST /api/skills/publish', 'DELETE /api/drafts/prisa'], true, ['abrir', 'volver'], 1]);
});

test('mientras se publica, volver espera y lo que se pulse después no empieza: un solo diálogo, y volver sigue respondiendo', async (t) => {
  const lenta = retenida(HECHO);
  const montado = montar(t, { rutas: { ...ABRIR, 'POST /api/skills/publish': lenta.ruta }, respuestas: [true, false, true] });
  await entrar(montado, 1);
  await pulsar('#lab-publish');
  escribir('nuevo texto');
  await pulsar('#lab-back');
  await pulsar('#lab-back');
  await pulsarPestana('+ fichero');
  await quitarPestana('phases/01.md');
  await quitarPestana('phases/01.md');
  await abrir(2);
  await pulsar('#lab-save');
  await lenta.soltar();
  assert.deepEqual([montado.vistos.map(([, titulo]) => titulo), pieza('#lab-work').hidden, claves(montado.llamadas).at(-1)], [['Publicar «faq»', 'Cambios sin guardar'], false, 'POST /api/skills/publish']);
  await pulsar('#lab-back');
  assert.deepEqual([montado.vistos.length, pieza('#lab-work').hidden, montado.avisos], [3, true, ['abrir', 'volver']]);
});

test('mientras volver espera, guardar no empieza', async (t) => {
  const pregunta = Promise.withResolvers();
  const montado = montar(t, { respuestas: [pregunta.promise] });
  await entrar(montado, 1);
  escribir('# Otra');
  await pulsar('#lab-back');
  await pulsar('#lab-save');
  pregunta.resolve(false);
  await asentar();
  assert.equal(claves(montado.llamadas).some((clave) => clave.startsWith('PUT')), false);
});

test('tras fallar una acción, las demás vuelven a empezar', async (t) => {
  const salidas = [NO_DEJA, HECHO];
  const montado = montar(t, { rutas: { ...ABRIR, 'PUT /api/drafts/faq': () => salidas.shift() } });
  await entrar(montado, 1);
  await pulsar('#lab-save');
  await pulsar('#lab-save');
  assert.equal(estado()[0], 'borrador guardado');
});

test('mientras algo está en marcha, las otras acciones de esa skill no empiezan', async (t) => {
  const lenta = retenida(HECHO);
  const montado = montar(t, { rutas: { ...ABRIR, 'PUT /api/drafts/faq': lenta.ruta } });
  await entrar(montado, 1);
  pieza('#lab-save').click();
  await pulsar('#lab-publish');
  await pulsar('#lab-delete');
  assert.deepEqual(montado.vistos, []);
  await lenta.soltar();
});

for (const [indice, ruta, titulo, aviso, boton] of [
  [0, 'DELETE /api/drafts/prisa', 'Eliminar borrador', 'Se eliminará el borrador <code>prisa</code>. Es solo local: no afecta al catálogo publicado del equipo.', 'Eliminar'],
  [1, 'DELETE /api/skills/faq', 'Eliminar skill publicada', '<strong>faq</strong> desaparecerá del catálogo de <strong>todo el equipo</strong> (paleta incluida) y se borrará de la base central. Esta acción es irreversible.', 'Eliminar para todos'],
]) {
  test(`${titulo} pide confirmarlo y, si no se confirma, no borra nada`, async (t) => {
    const montado = montar(t, { respuestas: [false] });
    await entrar(montado, indice);
    await pulsar('#lab-delete');
    assert.deepEqual([montado.vistos, claves(montado.llamadas).includes(ruta)], [[['confirm', titulo, aviso, boton]], false]);
  });

  test(`${titulo}, confirmado, lo borra y vuelve al catálogo`, async (t) => {
    const montado = montar(t, { rutas: { ...ABRIR, [ruta]: () => HECHO }, respuestas: [true] });
    await entrar(montado, indice);
    await pulsar('#lab-delete');
    assert.deepEqual([claves(montado.llamadas).at(-1), pieza('#lab-work').hidden, montado.avisos], [ruta, true, ['abrir', 'volver']]);
  });

  test(`${titulo}: si no se puede, dice por qué y se queda en el editor`, async (t) => {
    const montado = montar(t, { rutas: { ...ABRIR, [ruta]: () => NO_DEJA }, respuestas: [true] });
    await entrar(montado, indice);
    await pulsar('#lab-delete');
    assert.deepEqual([montado.vistos.at(-1), pieza('#lab-work').hidden], [['alert', 'No se pudo eliminar', 'La base &lt;no&gt; deja'], false]);
  });
}

test('abrir otra mientras se borra una espera a que acabe y se queda abierta la nueva, con lo que se escriba', async (t) => {
  const lenta = retenida(HECHO);
  const montado = montar(t, { rutas: { ...ABRIR, 'DELETE /api/skills/faq': lenta.ruta }, respuestas: [true] });
  await entrar(montado, 1);
  await pulsar('#lab-delete');
  await abrir(2);
  assert.equal(pieza('#lab-skill-id').textContent, 'faq');
  await lenta.soltar();
  escribir('cambio mío');
  assert.deepEqual([pieza('#lab-skill-id').textContent, pieza('#lab-work').hidden, pieza('#lab-textarea').value, estado()[0]], ['jira', false, 'cambio mío', 'cambios sin guardar']);
});

test('si al acabar de borrar ya se está en otra vista, no la cambia', async (t) => {
  const lenta = retenida(HECHO);
  const montado = montar(t, { rutas: { ...ABRIR, 'DELETE /api/skills/faq': lenta.ruta }, respuestas: [true] });
  await entrar(montado, 1);
  await pulsar('#lab-delete');
  pieza('#view-lab').hidden = true;
  await lenta.soltar();
  assert.deepEqual([pieza('#lab-work').hidden, montado.avisos], [true, ['abrir']]);
});

test('pulsar volver varias veces vuelve una sola vez', async (t) => {
  const montado = montar(t);
  await entrar(montado, 1);
  pieza('#lab-back').click();
  pieza('#lab-back').click();
  await asentar();
  assert.deepEqual(montado.avisos, ['abrir', 'volver']);
});

test('volver mientras se borra vuelve una sola vez', async (t) => {
  const lenta = retenida(HECHO);
  const montado = montar(t, { rutas: { ...ABRIR, 'DELETE /api/skills/faq': lenta.ruta }, respuestas: [true] });
  await entrar(montado, 1);
  await pulsar('#lab-delete');
  await pulsar('#lab-back');
  await lenta.soltar();
  assert.deepEqual(montado.avisos, ['abrir', 'volver']);
});
