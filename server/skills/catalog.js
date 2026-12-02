import fs from 'node:fs';
import path from 'node:path';
import { parseFrontmatter, skillMeta } from './skills.js';

// <dir>/<id>/SKILL.md → lo que enseña la paleta. Se lee cada vez: una
// sincronización se ve sin reiniciar.
export const skillList = (dir) => {
  try {
    return fs.readdirSync(dir, { withFileTypes: true })
      .filter((d) => d.isDirectory())
      .map((d) => {
        const md = path.join(dir, d.name, 'SKILL.md');
        if (!fs.existsSync(md)) return null;
        const { id, label, description, category, enabled } = skillMeta(d.name, parseFrontmatter(fs.readFileSync(md, 'utf8')));
        return enabled ? { id, label, description, category } : null;
      })
      .filter(Boolean);
  } catch {
    return [];
  }
};

// Los ficheros de una carpeta, por nombre: readdir los da en el orden del sistema de ficheros (Windows, sin distinguir
// mayúsculas; Linux, cualquiera), y así una skill sale igual en todas partes.
const byName = (a, b) => (a.name < b.name ? -1 : a.name > b.name ? 1 : 0);
export const walkDir = (dir, base = '') => fs.readdirSync(dir, { withFileTypes: true }).sort(byName).flatMap((e) =>
  e.isDirectory() ? walkDir(path.join(dir, e.name), path.posix.join(base, e.name))
    : [{ path: path.posix.join(base, e.name), content: fs.readFileSync(path.join(dir, e.name), 'utf8') }]);

export const removeSkillDir = (dir, id) => fs.rmSync(path.join(dir, id), { recursive: true, force: true });
