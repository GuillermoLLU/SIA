import { test } from 'node:test';
import assert from 'node:assert/strict';
import { formularioHtml, introHtml } from '../ayudantes-vista.js';
import { JIRA, SU_JIRA } from './constantes.js';

test('las dos ventanas: su título, su campo, lo que se hace y su botón, con su Jira mirándose arriba', () => {
  const diagnosticar = formularioHtml('diagnose', 'INC<1>');
  assert.match(diagnosticar, /^<form class="iss-act-form jr" data-act-form="jira-resuelto" data-modo="diagnose" novalidate>\s*<header><h3>Establecer diagnóstico<\/h3><span>INC&lt;1&gt;<\/span><\/header>/);
  assert.match(diagnosticar, /data-marca="mirando-el-jira">Mirando su Jira…<\/p>/);
  assert.match(diagnosticar, /<span>Diagnóstico: la causa del problema<\/span><textarea id="iss-f-jr" name="text" rows="7"/);
  assert.match(diagnosticar, /Queda como nota \[DIAGNOSTICO\] en Seguimiento y en Remedy, y la incidencia vuelve a En curso\./);
  assert.match(diagnosticar, /data-marca="hacerlo">Guardar diagnóstico<\/button>/);
  const reabrir = formularioHtml('reopen', 'INC1');
  assert.match(reabrir, /data-modo="reopen"[\s\S]*<h3>Reabrir escalado<\/h3>[\s\S]*<span>Por qué no convence la solución<\/span><textarea id="iss-f-jr" name="reason" rows="6"[\s\S]*data-marca="hacerlo">Reabrir<\/button>/);
});

test('lo de su Jira: clave, estado, cuándo se resolvió, el enlace, el resumen, el comentario de cierre y el detalle desplegable', () => {
  const html = introHtml(SU_JIRA);
  assert.match(html, /<p><b class="iss-code">ERA-1<\/b> · Resuelto · resuelto el 02\/12 10:00 · <a href="https:\/\/jira.test\/browse\/ERA-1" target="_blank" rel="noopener">Abrir en Jira ↗<\/a><\/p>/);
  assert.match(html, /<p class="jr-resumen">Falla &lt;el&gt; stock<\/p>/);
  assert.match(html, /<p class="jr-c"><small>Comentario de cierre · Eva · 02\/12 10:00<\/small>Corregido en la 3\.2<\/p>/);
  assert.match(html, /<dl class="jr-datos"><div><dt>Prioridad<\/dt><dd>Alta<\/dd><\/div><div><dt>Tipo<\/dt><dd>Bug<\/dd><\/div><div><dt>Equipo<\/dt><dd>ERA<\/dd><\/div><div><dt>Asignado<\/dt><dd>Nadie<\/dd><\/div><div><dt>Abierto<\/dt><dd>01\/12 09:00<\/dd><\/div><\/dl>/);
  assert.match(html, /<small>Descripción<\/small>Sin descripción\./);
  assert.match(html, /<small>Bea<\/small>Mirando/);
  assert.match(html, /Los 2 últimos de 3 comentarios/);
});

test('lo de su Jira, sin resolver, sin enlace, sin comentarios, con equipo y asignado; sin Jira, el porqué', () => {
  const sinNada = introHtml({ key: 'ERA-1', url: '', closing: null, jira: { ...JIRA, resolved: '', team: 'Equipo', assignee: 'Ana', description: 'Detalle', comments: [], total: 0, priority: '', created: '' } });
  assert.match(sinNada, /<p><b class="iss-code">ERA-1<\/b> · Resuelto<\/p>/);
  assert.match(sinNada, /<small>El Jira no tiene comentarios<\/small>/);
  assert.match(sinNada, /<dl class="jr-datos"><div><dt>Tipo<\/dt><dd>Bug<\/dd><\/div><div><dt>Equipo<\/dt><dd>Equipo<\/dd><\/div><div><dt>Asignado<\/dt><dd>Ana<\/dd><\/div><\/dl>/);
  assert.match(sinNada, /<small>Descripción<\/small>Detalle<\/p>/);
  assert.doesNotMatch(sinNada, /últimos de/);
  assert.match(introHtml({ jira: null, jiraError: 'No se llega a <Jira>' }), /data-marca="sin-jira">No se llega a &lt;Jira&gt;<\/p>/);
  assert.match(introHtml({ jira: null }), /data-marca="sin-jira">No se ha podido leer su Jira\.<\/p>/);
});
