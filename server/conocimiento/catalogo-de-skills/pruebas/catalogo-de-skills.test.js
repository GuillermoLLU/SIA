import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { carpetaTemporal } from '../../compartido/pruebas/ayudantes.js';
import { catalogoDeSkills } from '../catalogo-de-skills.js';
import { ponerSkill } from './ayudantes.js';

test('una por carpeta con su SKILL.md encendido', (t) => {
  const carpeta = carpetaTemporal(t);
  ponerSkill(carpeta, 'jira', '---\ncommandLabel: Jira\ncategory: data\nversion: 2\n---\n');
  ponerSkill(carpeta, 'apagada', '---\nenabled: false\n---\n');
  fs.mkdirSync(path.join(carpeta, 'sin-ficha'));
  fs.writeFileSync(path.join(carpeta, 'suelto.md'), 'x');
  assert.deepEqual(catalogoDeSkills(carpeta), [{ id: 'jira', label: 'Jira', description: '', category: 'data' }]);
});

test('una carpeta vacía o que no está, ninguna', (t) => {
  const carpeta = carpetaTemporal(t);
  assert.deepEqual([catalogoDeSkills(carpeta), catalogoDeSkills(path.join(carpeta, 'no-esta'))], [[], []]);
});

test('lo que cambia en la carpeta se ve sin reiniciar', (t) => {
  const carpeta = carpetaTemporal(t);
  catalogoDeSkills(carpeta);
  ponerSkill(carpeta, 'nueva', '# Nueva');
  assert.deepEqual(catalogoDeSkills(carpeta).map(({ id }) => id), ['nueva']);
});
