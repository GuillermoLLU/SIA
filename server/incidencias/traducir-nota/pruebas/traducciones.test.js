import { test } from 'node:test';
import assert from 'node:assert/strict';
import { crearTraducciones } from '../traducciones.js';

const conCopilot = (respuesta = (nota) => Promise.resolve(`ES ${nota}`)) => {
  const pedidas = [];
  const traduccionDe = crearTraducciones((nota) => {
    pedidas.push(nota);
    return respuesta(nota);
  });
  return { traduccionDe, pedidas };
};

test('cada nota se traduce una vez, aunque se pida a la vez o después', async () => {
  const { traduccionDe, pedidas } = conCopilot();
  const [una, otra] = await Promise.all([traduccionDe('INC1', 'Hello'), traduccionDe('INC1', 'Hello')]);
  assert.deepEqual([una, otra, await traduccionDe('INC1', 'Hello'), pedidas], ['ES Hello', 'ES Hello', 'ES Hello', ['Hello']]);
});

test('cada issue tiene la suya, y si su nota cambia se vuelve a traducir', async () => {
  const { traduccionDe, pedidas } = conCopilot();
  const traducidas = [await traduccionDe('INC1', 'Hello'), await traduccionDe('INC2', 'Hello'), await traduccionDe('INC1', 'Bye')];
  assert.deepEqual([traducidas, pedidas], [['ES Hello', 'ES Hello', 'ES Bye'], ['Hello', 'Hello', 'Bye']]);
});

test('una traducción que falla no se guarda: la siguiente vez se vuelve a pedir', async () => {
  let veces = 0;
  const { traduccionDe, pedidas } = conCopilot(() => (veces++ ? Promise.resolve('Hola') : Promise.reject(new Error('sin sesión'))));
  await assert.rejects(traduccionDe('INC1', 'Hello'), { message: 'sin sesión' });
  await new Promise(setImmediate);
  assert.deepEqual([await traduccionDe('INC1', 'Hello'), pedidas.length], ['Hola', 2]);
});

test('el fallo de una nota que ya cambió no borra la de la nota nueva', async () => {
  const pendientes = [];
  const { traduccionDe, pedidas } = conCopilot(() => new Promise((resolve, reject) => pendientes.push({ resolve, reject })));
  const vieja = traduccionDe('INC1', 'Hello').catch(() => 'falló');
  const nueva = traduccionDe('INC1', 'Bye');
  pendientes[0].reject(new Error('no'));
  pendientes[1].resolve('Adiós');
  await vieja;
  assert.deepEqual([await nueva, await traduccionDe('INC1', 'Bye'), pedidas], ['Adiós', 'Adiós', ['Hello', 'Bye']]);
});
