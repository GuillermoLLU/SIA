import { test } from 'node:test';
import assert from 'node:assert/strict';
import { comprobacionCon, errorCertificados } from './ayudantes.js';

test('equipo listo: prueba la base y la VPN, sin releer los certificados', async () => {
  const { registro, comprobar } = comprobacionCon();
  await comprobar();
  assert.deepEqual(registro, ['health', ['vpn', 'jira.x']]);
});

test('los acaba de instalar: falla, los relee y, al volver a probar, pasa', async () => {
  const { registro, comprobar } = comprobacionCon({ salud: [async () => { throw errorCertificados(); }, async () => ({})] });
  await comprobar();
  assert.deepEqual(registro, ['health', 'refreshCerts', 'health', ['vpn', 'jira.x']]);
});

test('sin certificados: los relee una vez y da el error de la base, con su guía', async () => {
  const error = errorCertificados();
  const { registro, comprobar } = comprobacionCon({ salud: [async () => { throw error; }] });
  await assert.rejects(comprobar(), (e) => e === error);
  assert.deepEqual(registro, ['health', 'refreshCerts', 'health', ['vpn', 'jira.x']]);
});

test('fuera de la VPN: 503 con code vpn', async () => {
  await assert.rejects(comprobacionCon({ vpn: false }).comprobar(), (e) => e.status === 503 && e.code === 'vpn' && e.message === 'No estás conectado a la VPN del cliente.');
});

test('sin VPN configurada, no se mira', async () => {
  const { registro, comprobar } = comprobacionCon({ vpn: false, vpnHost: '' });
  await comprobar();
  assert.deepEqual(registro, ['health']);
});

test('sin certificados ni VPN: los dos a la vez, con la guía', async () => {
  await assert.rejects(comprobacionCon({ salud: [async () => { throw errorCertificados(); }], vpn: false }).comprobar(),
    (e) => e.status === 503 && e.code === 'certs-vpn' && e.message === 'Faltan los certificados y la VPN del cliente.' && e.help.url === 'https://guia');
});

test('sin certificados ni VPN y sin guía configurada: los dos a la vez, sin guía', async () => {
  const sinGuia = Object.assign(new Error('Faltan.'), { status: 503, code: 'certs' });
  await assert.rejects(comprobacionCon({ salud: [async () => { throw sinGuia; }], vpn: false }).comprobar(), (e) => e.code === 'certs-vpn' && !e.help?.url);
});

test('la base cae por otro motivo: ese error, sin releer nada ni mirar la VPN', async () => {
  const error = Object.assign(new Error('Sin conexión con la base de la instancia.'), { status: 503 });
  const { registro, comprobar } = comprobacionCon({ salud: [async () => { throw error; }], vpn: false });
  await assert.rejects(comprobar(), (e) => e === error);
  assert.deepEqual(registro, ['health']);
});
