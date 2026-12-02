import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { skillList, walkDir } from './catalog.js';

test('skillList: una por carpeta con SKILL.md activo; sin carpeta, nada', () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'sia-skills-'));
  fs.mkdirSync(path.join(dir, 'jira')); fs.writeFileSync(path.join(dir, 'jira', 'SKILL.md'), '---\ncommandLabel: Jira\ncategory: data\n---\n');
  fs.mkdirSync(path.join(dir, 'off')); fs.writeFileSync(path.join(dir, 'off', 'SKILL.md'), '---\nenabled: false\n---\n');
  fs.mkdirSync(path.join(dir, 'vacia'));
  assert.deepEqual(skillList(dir), [{ id: 'jira', label: 'Jira', description: '', category: 'data' }]);
  assert.deepEqual(skillList(path.join(dir, 'no-existe')), []);
  fs.rmSync(dir, { recursive: true, force: true });
});

test('walkDir: los ficheros de una carpeta, por nombre y con rutas de Unix', () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'sia-walk-'));
  fs.mkdirSync(path.join(dir, 'phases'));
  fs.writeFileSync(path.join(dir, 'SKILL.md'), 'a');
  fs.writeFileSync(path.join(dir, 'phases', '01.md'), 'b');
  assert.deepEqual(walkDir(dir), [{ path: 'SKILL.md', content: 'a' }, { path: 'phases/01.md', content: 'b' }]);
  fs.rmSync(dir, { recursive: true, force: true });
});
