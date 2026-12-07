import { test } from 'node:test';
import assert from 'node:assert/strict';
import { enRemedyFalso, issue, plataformaFalsa } from '../../compartido/pruebas/ayudantes.js';
import { QUIEN } from '../../compartido/pruebas/constantes.js';
import { pasarAMiMesa } from '../ayudantes-pasar.js';

// una foto con esas issues, sin fichero
const fotoDe = (...issues) => ({ buscar: (id) => issues.find((una) => una.id === id) ?? null, caducar: () => {} });

const pasar = async (foto, id, fallos) => {
  const platform = plataformaFalsa();
  const { remedy, enRemedy } = enRemedyFalso(foto, 'http://remedy · ana', fallos);
  await pasarAMiMesa({ foto, platform, enRemedy }, QUIEN, id);
  return { llamadas: platform.llamadas, escritas: remedy.escritas };
};

test('la base la pasa a su mesa, con su origen, y Remedy, a su nombre', async () => assert.deepEqual(await pasar(fotoDe(issue('INC1', { sisu: true, status: 'PENDING', assignee: 'Luis Pérez' })), 'INC1'), {
  llamadas: [['jwt-de-ana', 'platform_take_issue', { p_issue: 'INC1', p_origin: 'SISU' }]],
  escritas: [['updateIncident', 'INC1', { Assignee: 'Ana López' }]],
}));

test('si ya lleva su nombre en Remedy, o ya no está en la foto, solo la base', async () => {
  for (const [foto, id] of [[fotoDe(issue('INC1', { assignee: 'ANA LOPEZ' })), 'INC1'], [fotoDe(), 'INC9']]) assert.deepEqual((await pasar(foto, id)).escritas, []);
});

test('si Remedy no lo acepta, sigue siendo suya en SIA y se dice, con su estado o 503', async () => {
  for (const [fallo, estado] of [[Object.assign(new Error('Sin permiso.'), { status: 403 }), 403], [new Error('No responde.'), 503]]) {
    await assert.rejects(pasar(fotoDe(issue('INC1')), 'INC1', { updateIncident: fallo }), { status: estado, message: `INC1 ya es tuya en SIA, pero Remedy no la ha cambiado: ${fallo.message}` });
  }
});

test('si la base no la deja, no se toca Remedy', async () => {
  const foto = fotoDe(issue('INC1'));
  const { remedy, enRemedy } = enRemedyFalso(foto);
  const platform = plataformaFalsa({ platform_take_issue: () => Promise.reject(new Error('No conoces SGA.')) });
  await assert.rejects(pasarAMiMesa({ foto, platform, enRemedy }, QUIEN, 'INC1'), { message: 'No conoces SGA.' });
  assert.deepEqual(remedy.escritas, []);
});
