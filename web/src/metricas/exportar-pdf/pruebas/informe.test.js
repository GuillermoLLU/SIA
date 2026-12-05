import { test } from 'node:test';
import assert from 'node:assert/strict';
import { informeHtml, partesDelInforme } from '../ayudantes-informe.js';
import { enHora } from './ayudantes-reloj.js';
import { contenidoDe } from './ayudantes-contenido.js';
import { COLORES, GENERADO, VARS } from './constantes.js';

test('las partes del informe: su título, su cabecera, lo de arriba y cada pestaña con su título, sus colores y el logo', () => {
  const partes = enHora(GENERADO, () => partesDelInforme(contenidoDe(['resumen']), 'http://sia.test/logo.png'));
  assert.deepEqual([partes.titulo, partes.cuerpo, partes.colores, partes.logo], ['Indra: resumen', '<p>arriba</p><h2 class="mt-rep-tab">Resumen</h2><section>resumen</section>', COLORES, 'http://sia.test/logo.png']);
  assert.match(partes.cabecera, /^<header class="mt-rep-head"><h1>Indra: resumen<\/h1><dl><dt>Vista<\/dt><dd>Servicio<\/dd><dt>Pestaña<\/dt><dd>Resumen<\/dd>/);
});

test('con varias pestañas, cada una con su número y, de la segunda en adelante, en hoja nueva', () => {
  const { cuerpo, cabecera } = enHora(GENERADO, () => partesDelInforme(contenidoDe(['backlog', 'resumen']), ''));
  assert.equal(cuerpo, '<p>arriba</p><h2 class="mt-rep-tab">1. Backlog</h2><section>backlog</section><h2 class="mt-rep-tab mt-rep-break">2. Resumen</h2><section>resumen</section>');
  assert.match(cabecera, /<dt>Pestañas<\/dt><dd>1\. Backlog, 2\. Resumen<\/dd>/);
});

test('el título de una pestaña va escapado', () => {
  const { cuerpo } = enHora(GENERADO, () => partesDelInforme({ ...contenidoDe([]), pestanas: [{ nombre: '<b>', html: '' }] }, ''));
  assert.equal(cuerpo, '<p>arriba</p><h2 class="mt-rep-tab">&lt;b&gt;</h2>');
});

test('el documento: se ve en claro con el tema de la app, con su base, sus estilos, los de impresión, el logo, la cabecera y el cuerpo', () => {
  const html = informeHtml({ titulo: 'Informe <1>', cabecera: '<header>h</header>', cuerpo: '<div>b</div>', colores: COLORES, logo: 'http://sia.test/logo.png' }, { estilos: '<style>x</style>', vars: VARS, base: 'http://sia.test/' });
  assert.match(html, /^<!doctype html><html lang="es" class="styled" data-mode="light" style="--bg: #fff"><head><meta charset="utf-8">/);
  assert.match(html, /<base href="http:\/\/sia.test\/"><title>Informe &lt;1&gt;<\/title><style>x<\/style><style>\n {2}@page \{ size: A4 landscape; margin: 10mm; \}/);
  assert.match(html, /<body><div class="mt-view mt-print" style="--mt-base0: #2f6fb5"><img class="mt-rep-logo" src="http:\/\/sia.test\/logo.png" alt="SIA"><header>h<\/header><div>b<\/div><\/div><\/body><\/html>$/);
});
