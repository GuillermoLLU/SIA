import { test } from 'node:test';
import assert from 'node:assert/strict';
import { cabeceraEscaladaHtml, cabeceraHtml, grandesHtml } from '../ayudantes-vista.js';
import { issue, nombresDelMenu } from './ayudantes.js';
import { AHORA, PENDIENTE } from './constantes.js';

test('la cabecera: Resolver y Escalar a la vista y el resto en «Otras acciones», cerrado y con su flecha', () => {
  const html = cabeceraHtml(issue(), true);
  assert.match(html, /^<div class="iss-actions"><button class="lab-btn primary" data-act="resolve">Resolver<\/button><button class="lab-btn" data-act="escalate">Escalar<\/button><div class="iss-more"><button type="button" class="lab-btn" data-more aria-expanded="false" aria-controls="iss-more-menu">Otras acciones<svg/);
  assert.deepEqual(nombresDelMenu(html), ['Llamada', 'Contactar con el centro', 'Abrir WAR-ROOM', 'Dividir la issue', 'Traspasar', 'Devolver a la cola']);
});

test('«Otras acciones»: cada una con su icono y su nombre, en grupos separados por una línea; Devolver, con su data-release', () => {
  const html = cabeceraHtml(issue(), true);
  assert.match(html, /<b>Contactar con el centro<\/b><\/button><hr><button type="button" data-act="warroom"><svg[^]*<b>Abrir WAR-ROOM<\/b><\/button><hr><button type="button" data-act="split">[^]*<b>Dividir la issue<\/b><\/button><hr><button type="button" data-act="transfer">[^]*<b>Traspasar<\/b><\/button><button type="button" data-release><svg[^]*<b>Devolver a la cola<\/b><\/button><\/div><\/div><\/div>$/);
});

test('sin cogerla en SIA no se divide, ni se traspasa ni se devuelve; una alta, sin WAR-ROOM', () => {
  assert.deepEqual(nombresDelMenu(cabeceraHtml(issue(), false)), ['Llamada', 'Contactar con el centro', 'Abrir WAR-ROOM']);
  assert.deepEqual(nombresDelMenu(cabeceraHtml(issue({ priority: 'HIGH' }), true)), ['Llamada', 'Contactar con el centro', 'Dividir la issue', 'Traspasar', 'Devolver a la cola']);
});

test('la cabecera de una pendiente de otro: a quién está escalada y desde cuándo, y solo hablar con el centro en «Otras acciones»', () => {
  const html = cabeceraEscaladaHtml(PENDIENTE, false);
  assert.match(html, /^<div class="iss-actions"><span class="iss-escalated" title="Pendiente de un tercero: escalar o devolverla no tiene sentido hasta que responda; si ya está solucionada, se puede resolver"><svg[^]*<\/svg><b>Escalada a Proveedor<\/b><span>desde el 15\/09 08:30<\/span><\/span><div class="iss-more">/);
  assert.deepEqual(nombresDelMenu(html), ['Llamada', 'Contactar con el centro']);
  assert.match(cabeceraEscaladaHtml({ ...PENDIENTE, reason: '<x>', changes: [] }, false), /<b>Escalada<\/b><span>desde el 20\/09 09:00<\/span>/);
});

test('las grandes de una pendiente mía: Reclamar respuesta con sus días sin moverse en su color, y Traspasar', () => {
  const html = grandesHtml(PENDIENTE, AHORA, true);
  assert.match(html, /^<aside class="iss-card iss-pending-acts" aria-label="Qué hacer con ella">\s*<button class="iss-big-act primary" data-act="chase"><svg[^]*<\/svg><span>Reclamar respuesta<\/span><em class="iss-big-still late">39 días sin moverse<\/em><\/button><button class="iss-big-act" data-act="transfer"><svg[^]*<\/svg><span>Traspasar<\/span><\/button>\s*<\/aside>$/);
});

test('las grandes de una pendiente de otro: Reclamar y Reasignar, sin Traspasar', () => {
  const html = grandesHtml({ ...PENDIENTE, modified: '2026-10-28 11:00' }, AHORA, false);
  assert.match(html, /<em class="iss-big-still ok">1 día sin moverse<\/em><\/button><button class="iss-big-act" data-act="reassign"><svg[^]*<\/svg><span>Reasignar<\/span><\/button>/);
  assert.doesNotMatch(html, /data-act="transfer"/);
});

test('la cabecera de una pendiente mía: junto a a quién está escalada, Resolver', () => {
  assert.match(cabeceraEscaladaHtml(PENDIENTE, true), /<span>desde el 15\/09 08:30<\/span><\/span><button class="lab-btn primary" data-act="resolve">Resolver<\/button><div class="iss-more">/);
});

test('con el Jira resuelto: la marca en la cabecera (con cuándo, si se sabe) y, en una mía, diagnosticar y reabrir uno junto al otro', () => {
  const resuelta = { ...PENDIENTE, jira: { key: 'ERA-1', state: 'resolved', at: '2026-10-28 10:00' } };
  assert.match(cabeceraEscaladaHtml(resuelta, true), /^<div class="iss-actions"><span class="iss-jira-done" title="El Jira ERA-1 está resuelto: establece el diagnóstico[^"]*" data-marca="jira-resuelto">ERA-1 resuelto el 28\/10 10:00<\/span><span class="iss-escalated"/);
  assert.match(cabeceraEscaladaHtml({ ...resuelta, jira: { key: 'ERA-1', state: 'resolved' } }, true), />ERA-1 resuelto<\/span>/);
  assert.doesNotMatch(cabeceraEscaladaHtml(PENDIENTE, true), /iss-jira-done/);
  const grandes = grandesHtml(resuelta, AHORA, true);
  assert.match(grandes, /^<aside class="iss-card iss-pending-acts jira-done"/);
  assert.match(grandes, /data-act="diagnose"><svg[\s\S]*<\/svg><span>Establecer diagnóstico<\/span><em class="iss-big-still ok">ERA-1 resuelto<\/em><\/button>/);
  assert.match(grandes, /data-act="reopen"><svg[\s\S]*<\/svg><span>Reabrir escalado<\/span><\/button>/);
  assert.match(grandesHtml(resuelta, AHORA, false), /^<aside class="iss-card iss-pending-acts"/);
  assert.match(grandesHtml(PENDIENTE, AHORA, true), /^<aside class="iss-card iss-pending-acts"/);
});
