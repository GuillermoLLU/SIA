import { test } from 'node:test';
import assert from 'node:assert/strict';
import { abrir, abrirVisibilidad, botonDeVisibilidad, claves, elegirVisibilidad, entrar, escribir, estado, montar, opcionesDeVisibilidad, pestanas, pieza, pulsar, pulsarPestana, quitarPestana, retenida, tarjetas, visibilidadElegida } from './ayudantes.js';
import { ABRIR, AGENTE, COPIA, FICHEROS, HECHO, NO_DEJA, SKILLS } from './constantes.js';

test('abrir una publicada la enseña con su SKILL.md, sus ficheros por ruta y su visibilidad', async (t) => {
  const montado = montar(t);
  await entrar(montado, 1);
  assert.deepEqual([pieza('skill-abierta').textContent, pieza('contenido-del-fichero').value, estado(), pieza('editor-de-skill').hidden, montado.avisos], ['faq', '# FAQ', ['publicada', false], false, ['abrir']]);
  assert.deepEqual(pestanas(), [['SKILL.md', 'SKILL.md', true], ['phases/01.md', 'phases/01.md×', false], [undefined, '+ fichero', false]]);
  assert.deepEqual([botonDeVisibilidad().textContent, botonDeVisibilidad().disabled, pieza('publicar-skill').disabled, pieza('eliminar-skill').disabled, pieza('contenido-del-fichero').readOnly], ['SISU', false, false, false, false]);
});

test('abrir un borrador: sin proyecto todavía', async (t) => {
  const montado = montar(t);
  await entrar(montado, 0);
  assert.deepEqual([pieza('skill-abierta').textContent, estado(), visibilidadElegida()], ['prisa', ['borrador', false], '']);
});

test('una común publicada es de solo lectura para quien no es el dueño', async (t) => {
  const montado = montar(t, { permisos: AGENTE });
  await entrar(montado, 2);
  assert.deepEqual([estado(), botonDeVisibilidad().disabled, pieza('publicar-skill').disabled, pieza('eliminar-skill').disabled, pieza('contenido-del-fichero').readOnly], [['común · solo lectura (la edita quien tiene Administración)', false], true, true, true, true]);
});

for (const [indice, cual, elegida] of [[1, 'una de proyecto', 'h-sisu'], [0, 'un borrador', 'h-sga']]) {
  test(`quien no es el dueño edita ${cual}`, async (t) => {
    const montado = montar(t, { permisos: AGENTE });
    await entrar(montado, indice);
    assert.deepEqual([pieza('publicar-skill').disabled, pieza('contenido-del-fichero').readOnly, visibilidadElegida()], [false, false, elegida]);
  });
}

test('el dueño edita una común', async (t) => {
  const montado = montar(t);
  await entrar(montado, 2);
  assert.deepEqual([estado()[0], pieza('publicar-skill').disabled], ['publicada', false]);
});

test('sin saber aún qué abre su clave, una común es de solo lectura', async (t) => {
  const montado = montar(t, { permisos: null });
  await entrar(montado, 2);
  assert.deepEqual([pieza('publicar-skill').disabled, montado.vistos], [true, []]);
});

test('una sin SKILL.md se abre por su primer fichero', async (t) => {
  const montado = montar(t, { rutas: { ...ABRIR, 'GET /api/skills/faq': () => ({ status: 200, body: { ...SKILLS[0], files: [FICHEROS[0]] } }) } });
  await entrar(montado, 1);
  assert.deepEqual([pieza('contenido-del-fichero').value, pestanas()[0]], ['Paso uno', ['phases/01.md', 'phases/01.md×', true]]);
});

test('una sin ficheros se abre por un SKILL.md vacío, y lo escrito es suyo', async (t) => {
  const montado = montar(t, { rutas: { ...ABRIR, 'GET /api/skills/jira': () => ({ status: 200, body: { ...SKILLS[1], files: [] } }), 'PUT /api/drafts/jira': () => HECHO } });
  await entrar(montado, 2);
  assert.deepEqual([pieza('contenido-del-fichero').value, pestanas()], ['', [[undefined, '+ fichero', false]]]);
  escribir('x');
  await pulsar('guardar-borrador');
  assert.deepEqual(montado.llamadas.at(-1).cuerpo, { files: [{ path: 'SKILL.md', content: 'x' }] });
});

for (const [indice, ruta, titulo] of [[1, 'GET /api/skills/faq', 'No se pudo abrir la skill'], [0, 'GET /api/drafts/prisa', 'No se pudo abrir el borrador']]) {
  test(`${titulo}: dice por qué, escapado, y deja abrir otra`, async (t) => {
    const montado = montar(t, { rutas: { ...ABRIR, [ruta]: () => NO_DEJA } });
    await entrar(montado, indice);
    assert.deepEqual(montado.vistos, [['alert', titulo, 'La base &lt;no&gt; deja']]);
    await abrir(2);
    assert.equal(pieza('skill-abierta').textContent, 'jira');
  });
}

test('pulsar dos tarjetas seguidas abre solo la primera, una vez', async (t) => {
  const lenta = retenida({ status: 200, body: { ...SKILLS[0], files: FICHEROS } });
  const montado = montar(t, { rutas: { ...ABRIR, 'GET /api/skills/faq': lenta.ruta } });
  await entrar(montado);
  tarjetas()[1].click();
  tarjetas()[1].click();
  tarjetas()[2].click();
  await lenta.soltar();
  assert.deepEqual([claves(montado.llamadas).slice(3), pieza('skill-abierta').textContent], [['GET /api/skills/faq'], 'faq']);
});

test('mientras se abre una, pulsar otra o «Nueva skill» no hace nada; después, sí', async (t) => {
  const lenta = retenida({ status: 200, body: { ...SKILLS[0], files: FICHEROS } });
  const montado = montar(t, { rutas: { ...ABRIR, 'GET /api/skills/faq': lenta.ruta } });
  await entrar(montado, 1);
  await abrir(1);
  await abrir(2);
  await pulsar('crear-skill');
  await lenta.soltar();
  assert.deepEqual([claves(montado.llamadas).slice(3), pieza('skill-abierta').textContent, montado.vistos], [['GET /api/skills/faq'], 'faq', []]);
  await abrir(2);
  assert.equal(pieza('skill-abierta').textContent, 'jira');
});

test('escribir marca los cambios; cambiar de fichero conserva lo escrito en cada uno', async (t) => {
  const montado = montar(t);
  await entrar(montado, 1);
  escribir('# Otra');
  assert.deepEqual(estado(), ['cambios sin guardar', true]);
  await pulsarPestana('phases/01.md');
  assert.deepEqual([pieza('contenido-del-fichero').value, pestanas().map(([, , activa]) => activa)], ['Paso uno', [false, true, false]]);
  escribir('Paso dos');
  await pulsarPestana('SKILL.md');
  assert.equal(pieza('contenido-del-fichero').value, '# Otra');
});

for (const escrita of ['//phases/02.md', 'phases/02.md']) {
  test(`«+ fichero» lo añade con su título, sin barras delante, y lo abre: ${escrita}`, async (t) => {
    const montado = montar(t, { respuestas: [escrita] });
    await entrar(montado, 1);
    await pulsar('anadir-fichero');
    assert.deepEqual([montado.vistos, pieza('contenido-del-fichero').value, pestanas().map(([, texto]) => texto), estado()[0]], [[['prompt', 'Nuevo fichero', 'phases/01-captura.md', 'Ruta relativa dentro de la skill:']], '# phases/02.md\n\n', ['SKILL.md', 'phases/01.md×', 'phases/02.md×', '+ fichero'], 'cambios sin guardar']);
  });
}

test('«+ fichero» cancelado no añade nada', async (t) => {
  const montado = montar(t, { respuestas: [null] });
  await entrar(montado, 1);
  await pulsar('anadir-fichero');
  assert.deepEqual([montado.vistos.length, pestanas().length, estado()[0]], [1, 3, 'publicada']);
});

for (const escrita of ['', '/']) {
  test(`«+ fichero» sin ruta lo dice y no añade nada: ${JSON.stringify(escrita)}`, async (t) => {
    const montado = montar(t, { respuestas: [escrita] });
    await entrar(montado, 1);
    await pulsar('anadir-fichero');
    assert.deepEqual([montado.vistos[1], pestanas().length, estado()[0]], [['alert', 'Falta la ruta', 'Escribe la ruta del fichero.'], 3, 'publicada']);
  });
}

test('«+ fichero» con una ruta que ya está lo dice, escapado, y no toca el que había', async (t) => {
  const montado = montar(t, { respuestas: ['a<b>.md', 'a<b>.md'] });
  await entrar(montado, 1);
  await pulsar('anadir-fichero');
  escribir('mío');
  await pulsar('anadir-fichero');
  assert.deepEqual([montado.vistos.at(-1), pieza('contenido-del-fichero').value, pestanas()[1]], [['alert', 'Ya existe', 'La skill ya tiene un fichero <code>a&lt;b&gt;.md</code>.'], 'mío', ['a<b>.md', 'a<b>.md×', true]]);
});

test('quitar un fichero sin confirmarlo no lo quita', async (t) => {
  const montado = montar(t, { respuestas: [false] });
  await entrar(montado, 1);
  await quitarPestana('phases/01.md');
  assert.deepEqual([pestanas().length, estado()[0]], [3, 'publicada']);
});

test('quitar el fichero abierto lo pide confirmar y pasa a SKILL.md', async (t) => {
  const montado = montar(t, { respuestas: [true] });
  await entrar(montado, 1);
  await pulsarPestana('phases/01.md');
  await quitarPestana('phases/01.md');
  assert.deepEqual([montado.vistos, pestanas().map(([, texto]) => texto), pieza('contenido-del-fichero').value, estado()[0]], [[['confirm', 'Eliminar fichero', 'Se eliminará <code>phases/01.md</code> de la skill (al publicar desaparecerá también del catálogo).', 'Eliminar']], ['SKILL.md', '+ fichero'], '# FAQ', 'cambios sin guardar']);
});

test('quitar un fichero que no es el abierto deja abierto el que estaba', async (t) => {
  const montado = montar(t, { respuestas: ['z.md', true] });
  await entrar(montado, 1);
  await pulsar('anadir-fichero');
  await quitarPestana('phases/01.md');
  assert.deepEqual([pieza('contenido-del-fichero').value, pestanas()], ['# z.md\n\n', [['SKILL.md', 'SKILL.md', false], ['z.md', 'z.md×', true], [undefined, '+ fichero', false]]]);
});

test('el selector de visibilidad se abre y elige', async (t) => {
  const montado = montar(t);
  await entrar(montado, 1);
  await abrirVisibilidad();
  await elegirVisibilidad('h-sga');
  assert.equal(visibilidadElegida(), 'h-sga');
});

test('«Nueva skill» con cambios sin guardar en otra lo pregunta después de pedir el id', async (t) => {
  const montado = montar(t, { respuestas: ['nueva', false] });
  await entrar(montado, 1);
  escribir('# Otra');
  await pulsar('crear-skill');
  assert.deepEqual([montado.vistos.map(([tipo]) => tipo), pieza('skill-abierta').textContent, pieza('contenido-del-fichero').value], [['prompt', 'confirm'], 'faq', '# Otra']);
});

test('«Nueva skill» abre un borrador con la plantilla, sin guardar', async (t) => {
  const montado = montar(t, { respuestas: ['Mi-Skill'] });
  await entrar(montado);
  await pulsar('crear-skill');
  assert.deepEqual([montado.vistos, pieza('skill-abierta').textContent, estado(), pieza('contenido-del-fichero').value.startsWith('---\nname: mi-skill\n')], [[['prompt', 'Nueva skill', 'knowledge-faq', 'Identificador en kebab-case (será la carpeta y el nombre técnico):']], 'mi-skill', ['borrador nuevo (sin guardar)', true], true]);
});

for (const [escrito, aviso] of [
  [null, undefined],
  ['', ['alert', 'Falta el identificador', 'Escribe un identificador para la skill.']],
  ['con espacios', ['alert', 'Identificador inválido', 'Usa solo letras, números y guiones (p. ej. <code>knowledge-faq</code>).']],
  ['FAQ', ['alert', 'Ya existe', 'Ya hay una skill o un borrador <code>faq</code>.']],
  ['prisa', ['alert', 'Ya existe', 'Ya hay una skill o un borrador <code>prisa</code>.']],
]) {
  test(`«Nueva skill» no abre nada: ${JSON.stringify(escrito)}`, async (t) => {
    const montado = montar(t, { respuestas: [escrito] });
    await entrar(montado);
    await pulsar('crear-skill');
    assert.deepEqual([montado.vistos[1], pieza('editor-de-skill').hidden, montado.avisos], [aviso, true, []]);
  });
}

test('una skill nueva la edita también quien no es el dueño, y eliminarla es eliminar su borrador', async (t) => {
  const montado = montar(t, { permisos: AGENTE, respuestas: ['nueva', false] });
  await entrar(montado);
  await pulsar('crear-skill');
  assert.deepEqual([pieza('publicar-skill').disabled, pieza('contenido-del-fichero').readOnly], [false, false]);
  await pulsar('eliminar-skill');
  assert.equal(montado.vistos.at(-1)[1], 'Eliminar borrador');
});

test('abierta desde la copia, antes de saber los proyectos, solo se puede elegir Común', async (t) => {
  const lenta = retenida({ status: 200, body: [] });
  const montado = montar(t, { rutas: { ...ABRIR, 'GET /api/groups': lenta.ruta }, copia: JSON.stringify(COPIA) });
  const mostrando = montado.laboratorio.mostrar();
  await abrir(1);
  assert.deepEqual(opcionesDeVisibilidad(), ['']);
  await lenta.soltar();
  await mostrando;
});

test('volver sin cambios lleva al catálogo', async (t) => {
  const montado = montar(t);
  await entrar(montado, 1);
  await pulsar('volver-al-catalogo');
  assert.deepEqual([montado.vistos, pieza('editor-de-skill').hidden, montado.avisos], [[], true, ['abrir', 'volver']]);
});

for (const sale of [false, true]) {
  test(`volver con cambios lo pregunta y solo sale si se confirma: ${sale}`, async (t) => {
    const montado = montar(t, { respuestas: [sale] });
    await entrar(montado, 1);
    escribir('# Otra');
    await pulsar('volver-al-catalogo');
    assert.deepEqual([montado.vistos, pieza('editor-de-skill').hidden, montado.avisos], [[['confirm', 'Cambios sin guardar', 'Si vuelves al catálogo perderás los cambios no guardados. ¿Salir igualmente?', 'Salir sin guardar']], sale, sale ? ['abrir', 'volver'] : ['abrir']]);
  });
}

for (const [abre, id, texto] of [[false, 'faq', '# Otra'], [true, 'jira', '# Jira']]) {
  test(`abrir otra con cambios sin guardar lo pregunta y solo la abre si se confirma; si no, vuelve al editor: ${abre}`, async (t) => {
    const montado = montar(t, { respuestas: [abre] });
    await entrar(montado, 1);
    escribir('# Otra');
    await abrir(2);
    assert.deepEqual([montado.vistos, pieza('skill-abierta').textContent, pieza('contenido-del-fichero').value, montado.avisos], [[['confirm', 'Cambios sin guardar', '<strong>faq</strong> tiene cambios sin guardar y los perderás. ¿Abrir otra igualmente?', 'Abrir sin guardar']], id, texto, ['abrir', 'abrir']]);
  });
}

test('mientras hay algo en marcha, «+ fichero» y quitar no empiezan', async (t) => {
  const lenta = retenida(HECHO);
  const montado = montar(t, { rutas: { ...ABRIR, 'PUT /api/drafts/faq': lenta.ruta }, respuestas: ['z.md', true] });
  await entrar(montado, 1);
  pieza('guardar-borrador').click();
  await pulsar('anadir-fichero');
  await quitarPestana('phases/01.md');
  assert.deepEqual(montado.vistos, []);
  await lenta.soltar();
  assert.deepEqual([montado.vistos, pestanas().length], [[], 3]);
  await pulsar('anadir-fichero');
  await quitarPestana('phases/01.md');
  assert.deepEqual(montado.vistos.map(([tipo]) => tipo), ['prompt', 'confirm']);
});

test('lo escrito mientras carga otra skill se queda: no se abre ni se pregunta nada, y después se puede abrir', async (t) => {
  const lenta = retenida({ status: 200, body: { ...SKILLS[1], files: [{ path: 'SKILL.md', content: '# Jira' }] } });
  const montado = montar(t, { rutas: { ...ABRIR, 'GET /api/skills/jira': lenta.ruta }, respuestas: [true] });
  await entrar(montado, 1);
  await abrir(2);
  escribir('TEXTO MIO');
  await lenta.soltar();
  assert.deepEqual([montado.vistos, pieza('skill-abierta').textContent, pieza('contenido-del-fichero').value, estado()[0], montado.avisos], [[], 'faq', 'TEXTO MIO', 'cambios sin guardar', ['abrir']]);
  await abrir(2);
  assert.deepEqual([montado.vistos.length, pieza('skill-abierta').textContent], [1, 'jira']);
});

test('los cambios sin guardar se preguntan antes de pedir la otra', async (t) => {
  const montado = montar(t, { respuestas: [false] });
  await entrar(montado, 1);
  escribir('# Otra');
  await abrir(2);
  assert.equal(claves(montado.llamadas).includes('GET /api/skills/jira'), false);
});

test('volver mientras carga otra no hace nada: se abre la que se pidió', async (t) => {
  const lenta = retenida({ status: 200, body: { ...SKILLS[1], files: [{ path: 'SKILL.md', content: '# Jira' }] } });
  const montado = montar(t, { rutas: { ...ABRIR, 'GET /api/skills/jira': lenta.ruta } });
  await entrar(montado, 1);
  await abrir(2);
  await pulsar('volver-al-catalogo');
  await lenta.soltar();
  assert.deepEqual([pieza('skill-abierta').textContent, pieza('editor-de-skill').hidden, montado.avisos], ['jira', false, ['abrir', 'abrir']]);
});

test('la visibilidad elegida es la que se publica', async (t) => {
  const montado = montar(t, { rutas: { ...ABRIR, 'POST /api/skills/publish': () => HECHO }, respuestas: [true] });
  await entrar(montado, 1);
  await elegirVisibilidad('h-sga');
  await pulsar('publicar-skill');
  assert.equal(montado.llamadas.at(-1).cuerpo.scope, 'h-sga');
});
