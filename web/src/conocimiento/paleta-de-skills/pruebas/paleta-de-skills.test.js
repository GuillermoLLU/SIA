import { test } from 'node:test';
import assert from 'node:assert/strict';
import { escribir, pulsar, tecla } from '../../../ui/pruebas/ayudantes-dom.js';
import { abierta, atajo, aviso, elegida, enLista, fila, montar, pieza, textos } from './ayudantes.js';
import { FALTA, LARGA, ORDEN_JIRA, SIN_CHAT, SIN_SKILLS, SKILLS } from './constantes.js';

for (const teclas of [{ key: 'k', metaKey: true }, { key: 'K', ctrlKey: true }]) {
  test(`el atajo la abre con el foco en buscar, y otra vez la cierra: ${JSON.stringify(teclas)}`, (t) => {
    montar(t);
    const evento = atajo(teclas);
    assert.deepEqual([abierta(), evento.defaultPrevented, document.activeElement === pieza('buscar-skill')], [true, true, true]);
    atajo(teclas);
    assert.equal(abierta(), false);
  });
}

test('el atajo no llega a nadie más', (t) => {
  montar(t);
  const llegadas = [];
  document.body.addEventListener('keydown', (evento) => llegadas.push(evento.key));
  atajo({ key: 'k', metaKey: true });
  assert.deepEqual(llegadas, []);
});

for (const teclas of [{ key: 'k' }, { key: 'j', metaKey: true }]) {
  test(`otra tecla no la abre: ${JSON.stringify(teclas)}`, (t) => {
    montar(t);
    assert.deepEqual([atajo(teclas).defaultPrevented, abierta()], [false, false]);
  });
}

test('abierta, enseña las skills con su nombre, su categoría si la tiene y su descripción, escapadas, y la primera elegida', (t) => {
  const { paleta } = montar(t);
  paleta.alternar();
  assert.deepEqual([textos(), elegida()], [[['Nutrir <b>', 'data', 'Guarda entradas'], ['Jira', undefined, 'Petición'], ['FAQ', 'system', '']], ['knowledge-add']]);
});

test('abrirla de nuevo empieza de cero', (t) => {
  const { paleta } = montar(t);
  paleta.alternar();
  escribir(pieza('buscar-skill'), 'jira');
  pieza('describir-skill').value = 'algo';
  paleta.alternar();
  paleta.alternar();
  assert.deepEqual([pieza('buscar-skill').value, pieza('describir-skill').value, enLista().length, elegida()], ['', '', 3, ['knowledge-add']]);
});

test('buscar deja las que casan', (t) => {
  const { paleta } = montar(t);
  paleta.alternar();
  escribir(pieza('buscar-skill'), 'jira');
  assert.deepEqual(enLista(), ['jira-access']);
});

test('buscar devuelve la elegida a la primera', (t) => {
  const { paleta } = montar(t);
  paleta.alternar();
  tecla(pieza('buscar-skill'), 'ArrowDown');
  escribir(pieza('buscar-skill'), 'a');
  assert.deepEqual(elegida(), ['knowledge-add']);
});

test('las flechas mueven la elegida sin salirse de la lista', (t) => {
  const { paleta } = montar(t);
  paleta.alternar();
  const pasos = ['ArrowUp', 'ArrowDown', 'ArrowDown', 'ArrowDown', 'ArrowUp'].map((key) => {
    tecla(pieza('buscar-skill'), key);
    return elegida()[0];
  });
  assert.deepEqual(pasos, ['knowledge-add', 'jira-access', 'faq', 'faq', 'jira-access']);
});

test('pasar el ratón por otra fila la elige', (t) => {
  const { paleta } = montar(t);
  paleta.alternar();
  pulsar(fila('faq'), 'mousemove');
  assert.deepEqual(elegida(), ['faq']);
});

test('pasar el ratón por la elegida no repinta', (t) => {
  const { paleta } = montar(t);
  paleta.alternar();
  const misma = fila('knowledge-add');
  pulsar(misma, 'mousemove');
  assert.equal(fila('knowledge-add'), misma);
});

test('Enter manda la orden de la elegida y cierra', (t) => {
  const { paleta, mandadas } = montar(t);
  paleta.alternar();
  tecla(pieza('buscar-skill'), 'ArrowDown');
  tecla(pieza('buscar-skill'), 'Enter');
  assert.deepEqual([mandadas, abierta()], [[ORDEN_JIRA], false]);
});

test('pulsar una fila manda su orden y cierra', (t) => {
  const { paleta, mandadas } = montar(t);
  paleta.alternar();
  fila('jira-access').click();
  assert.deepEqual([mandadas, abierta()], [[ORDEN_JIRA], false]);
});

test('si la orden no llega al chat, sigue abierta', (t) => {
  const { paleta, mandadas } = montar(t, { llega: false });
  paleta.alternar();
  fila('jira-access').click();
  assert.deepEqual([mandadas, abierta()], [[ORDEN_JIRA], true]);
});

test('sin resultados, lo dice en lugar de la lista', (t) => {
  const { paleta } = montar(t);
  paleta.alternar();
  escribir(pieza('buscar-skill'), 'nada <b>');
  assert.deepEqual([aviso(), enLista()], ['Sin resultados para «nada <b>»', []]);
});

test('sin resultados, Enter no manda nada y sigue abierta', (t) => {
  const { paleta, mandadas } = montar(t);
  paleta.alternar();
  escribir(pieza('buscar-skill'), 'nada');
  tecla(pieza('buscar-skill'), 'Enter');
  assert.deepEqual([mandadas, abierta()], [[], true]);
});

for (const [opciones, texto] of [[{ chat: { hay: false }, llega: false }, SIN_CHAT], [{ skills: [] }, SIN_SKILLS]]) {
  test(`lo dice en lugar de la lista: ${texto}`, (t) => {
    const { paleta } = montar(t, opciones);
    paleta.alternar();
    assert.deepEqual([aviso(), enLista()], [texto, []]);
  });

  test(`las flechas no cambian ese aviso: ${texto}`, (t) => {
    const { paleta } = montar(t, opciones);
    paleta.alternar();
    tecla(pieza('buscar-skill'), 'ArrowDown');
    assert.equal(aviso(), texto);
  });
}

test('describir lo que se busca manda la orden de buscarla y cierra', (t) => {
  const { paleta, mandadas } = montar(t);
  paleta.alternar();
  pieza('describir-skill').value = ' ver "mis" tickets ';
  tecla(pieza('describir-skill'), 'Enter');
  assert.deepEqual([mandadas.length, mandadas[0].endsWith('El usuario busca esta funcionalidad: ver "mis" tickets'), abierta()], [1, true, false]);
});

for (const [escrito, motivo] of [['   ', FALTA], ['x'.repeat(2001), LARGA]]) {
  test(`describir se rechaza con su motivo y deja lo escrito: ${motivo}`, (t) => {
    const { paleta, mandadas } = montar(t);
    paleta.alternar();
    pieza('describir-skill').value = escrito;
    tecla(pieza('describir-skill'), 'Enter');
    assert.deepEqual([pieza('problema-al-describir').hidden, pieza('problema-al-describir').textContent, pieza('describir-skill').value, mandadas, abierta()], [false, motivo, escrito, [], true]);
  });
}

test('al abrirla de nuevo, el motivo ya no está', (t) => {
  const { paleta } = montar(t);
  paleta.alternar();
  tecla(pieza('describir-skill'), 'Enter');
  paleta.alternar();
  paleta.alternar();
  assert.equal(pieza('problema-al-describir').hidden, true);
});

test('sin chat, describir lo dice y no manda nada', (t) => {
  const { paleta, mandadas } = montar(t, { chat: { hay: false } });
  paleta.alternar();
  pieza('describir-skill').value = 'algo';
  tecla(pieza('describir-skill'), 'Enter');
  assert.deepEqual([pieza('problema-al-describir').textContent, mandadas, abierta()], [SIN_CHAT, [], true]);
});

test('si el chat deja de estar mientras está abierta, al aplicar lo dice y sigue abierta', (t) => {
  const chat = { hay: true };
  const { paleta } = montar(t, { chat, llega: false });
  paleta.alternar();
  chat.hay = false;
  fila('jira-access').click();
  assert.deepEqual([aviso(), abierta()], [SIN_CHAT, true]);
});

test('si lo descrito no llega al chat, sigue abierta con lo escrito', (t) => {
  const { paleta, mandadas } = montar(t, { llega: false });
  paleta.alternar();
  pieza('describir-skill').value = 'algo';
  tecla(pieza('describir-skill'), 'Enter');
  assert.deepEqual([mandadas.length, abierta(), pieza('describir-skill').value], [1, true, 'algo']);
});

for (const campo of ['buscar-skill', 'describir-skill']) {
  test(`Escape en ${campo} la cierra`, (t) => {
    const { paleta } = montar(t);
    paleta.alternar();
    tecla(pieza(campo), 'Escape');
    assert.equal(abierta(), false);
  });

  test(`otra tecla en ${campo} se escribe y no la cierra`, (t) => {
    const { paleta } = montar(t);
    paleta.alternar();
    assert.deepEqual([tecla(pieza(campo), 'a').defaultPrevented, abierta()], [false, true]);
  });
}

test('pulsar fuera la cierra', (t) => {
  t.mock.timers.enable({ apis: ['Date'] });
  const { paleta } = montar(t);
  paleta.alternar();
  t.mock.timers.tick(500);
  pulsar(pieza('paleta'));
  assert.equal(abierta(), false);
});

test('pulsar dentro y soltar fuera no la cierra', (t) => {
  t.mock.timers.enable({ apis: ['Date'] });
  const { paleta } = montar(t);
  paleta.alternar();
  t.mock.timers.tick(500);
  pulsar(pieza('buscar-skill'));
  pulsar(pieza('paleta'), 'mouseup');
  pulsar(pieza('paleta'), 'click');
  assert.equal(abierta(), true);
});

test('el segundo clic de un doble clic, que cae fuera, no la cierra', (t) => {
  t.mock.timers.enable({ apis: ['Date'] });
  const { paleta } = montar(t);
  paleta.alternar();
  t.mock.timers.tick(499);
  pulsar(pieza('paleta'));
  assert.equal(abierta(), true);
});

test('las skills que se le ponen son las que enseña al abrirla', (t) => {
  const { paleta } = montar(t);
  paleta.ponerSkills([SKILLS[2]]);
  paleta.alternar();
  assert.deepEqual(enLista(), ['faq']);
});
