import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { pedir } from '../../../shared/pruebas/ayudantes.js';
import { ABRE_TODO, BASE_DE_QUIEN_LLAMA, ID_MAL, IDS_DE_SKILL_EN_EL_LIMITE, IDS_DE_SKILL_NO_VALIDOS, NO_LABORATORIO, SKILLS, SOLO_LAB, SOLO_LECTURA } from '../../compartido/pruebas/constantes.js';
import { montar } from './ayudantes.js';
import { COMUN_SIN_PERMISO } from './constantes.js';

for (const [id, perms] of [['faq', SOLO_LAB], ['jira', ABRE_TODO]]) {
  test(`borra esa skill y ninguna más, quita su copia de este equipo y sincroniza: ${id}`, async (t) => {
    const { url, carpeta, tablas, sincronizadas } = await montar(t, perms);
    assert.deepEqual(await pedir(`${url}/${id}`, 'DELETE'), { status: 200, body: { ok: true, deleted: id } });
    assert.deepEqual([tablas.skills, fs.readdirSync(carpeta), sincronizadas], [SKILLS.filter((skill) => skill.id !== id), ['faq', 'jira'].filter((otra) => otra !== id), [BASE_DE_QUIEN_LLAMA]]);
  });
}

for (const id of IDS_DE_SKILL_EN_EL_LIMITE) {
  test(`borrar una que no está no falla y deja lo mismo: ${id}`, async (t) => {
    const { url, carpeta, tablas } = await montar(t, SOLO_LAB);
    assert.deepEqual(await pedir(`${url}/${id}`, 'DELETE'), { status: 200, body: { ok: true, deleted: decodeURIComponent(id) } });
    assert.deepEqual([tablas.skills.length, fs.readdirSync(carpeta).length], decodeURIComponent(id) === 'faq' ? [2, 1] : [3, 2]);
  });
}

for (const [id, perms, fallos, respuesta] of [
  ['jira', SOLO_LAB, [], { status: 403, body: { error: COMUN_SIN_PERMISO } }],
  ['faq', SOLO_LECTURA, [], { status: 403, body: { error: NO_LABORATORIO } }],
  ['faq', null, [], { status: 403, body: { error: NO_LABORATORIO } }],
  ['faq', SOLO_LAB, [['GET', 'skills']], { status: 503, body: { error: 'GET skills: la base no deja' } }],
  ['faq', SOLO_LAB, [['DELETE', 'skills']], { status: 503, body: { error: 'DELETE skills: la base no deja' } }],
  ...IDS_DE_SKILL_NO_VALIDOS.map((otro) => [otro, ABRE_TODO, [], { status: 400, body: { error: ID_MAL } }]),
]) {
  test(`no borra nada: ${id} ${JSON.stringify(perms)} ${JSON.stringify(fallos)} → ${respuesta.status}`, async (t) => {
    const { url, carpeta, tablas, sincronizadas } = await montar(t, perms, fallos);
    assert.deepEqual(await pedir(`${url}/${id}`, 'DELETE'), respuesta);
    assert.deepEqual([tablas.skills, fs.readdirSync(carpeta), sincronizadas], [SKILLS, ['faq', 'jira'], []]);
  });
}
