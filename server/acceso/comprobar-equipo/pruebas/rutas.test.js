import { test } from 'node:test';
import assert from 'node:assert/strict';
import { pedir } from '../../compartido/pruebas/ayudantes.js';
import { errorCertificados, falla, montarComprobacion } from './ayudantes.js';
import { LISTO, SIN_CERTIFICADOS, SIN_LOS_DOS, SIN_VPN } from './constantes.js';

test('equipo listo: prueba la base y la VPN, sin releer los certificados', async (t) => {
  const { url, registro } = await montarComprobacion(t);
  assert.deepEqual(await pedir(url, 'POST'), LISTO);
  assert.deepEqual(registro, ['health', ['vpn', 'jira.x']]);
});

test('los acaba de instalar: falla, los relee y, al volver a probar, pasa', async (t) => {
  const { url, registro } = await montarComprobacion(t, { salud: [falla(errorCertificados()), async () => ({})] });
  assert.deepEqual(await pedir(url, 'POST'), LISTO);
  assert.deepEqual(registro, ['health', 'refreshCerts', 'health', ['vpn', 'jira.x']]);
});

test('sin certificados: los relee una vez y da 503 con code certs y su guía', async (t) => {
  const { url, registro } = await montarComprobacion(t, { salud: [falla(errorCertificados())] });
  assert.deepEqual(await pedir(url, 'POST'), SIN_CERTIFICADOS);
  assert.deepEqual(registro, ['health', 'refreshCerts', 'health', ['vpn', 'jira.x']]);
});

test('fuera de la VPN: 503 con code vpn', async (t) => {
  const { url } = await montarComprobacion(t, { vpn: false });
  assert.deepEqual(await pedir(url, 'POST'), SIN_VPN);
});

test('sin VPN configurada, no se mira', async (t) => {
  const { url, registro } = await montarComprobacion(t, { vpn: false, vpnHost: '' });
  assert.deepEqual(await pedir(url, 'POST'), LISTO);
  assert.deepEqual(registro, ['health']);
});

test('sin certificados ni VPN: los dos a la vez, con la guía', async (t) => {
  const { url } = await montarComprobacion(t, { salud: [falla(errorCertificados())], vpn: false });
  assert.deepEqual(await pedir(url, 'POST'), SIN_LOS_DOS);
});

test('sin certificados ni VPN y sin guía configurada: los dos a la vez, con la guía vacía', async (t) => {
  const { url } = await montarComprobacion(t, { salud: [falla(errorCertificados(null))], vpn: false });
  assert.deepEqual(await pedir(url, 'POST'), { ...SIN_LOS_DOS, body: { ...SIN_LOS_DOS.body, help: { url: '' } } });
});

test('la base cae por otro motivo: 503 con ese error, sin releer nada ni mirar la VPN', async (t) => {
  const { url, registro } = await montarComprobacion(t, { salud: [falla(Object.assign(new Error('Sin conexión con la base de la instancia.'), { status: 503 }))], vpn: false });
  assert.deepEqual(await pedir(url, 'POST'), { status: 503, body: { error: 'Sin conexión con la base de la instancia.' } });
  assert.deepEqual(registro, ['health']);
});

test('solo responde a POST', async (t) => {
  const { url, registro } = await montarComprobacion(t);
  assert.deepEqual(await pedir(url, 'GET'), { status: 404, body: { error: 'no encontrado' } });
  assert.deepEqual(registro, []);
});
