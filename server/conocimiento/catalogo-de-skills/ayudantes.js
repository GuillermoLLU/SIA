import fs from 'node:fs';
import path from 'node:path';
import { fichaDe } from '../../shared/ficha-de-skill.js';
import { SKILL_MD } from './constantes.js';

export const fichaActiva = (carpeta, id) => {
  const fichero = path.join(carpeta, id, SKILL_MD);
  if (!fs.existsSync(fichero)) return [];
  const { label, description, category, enabled } = fichaDe(id, fs.readFileSync(fichero, 'utf8'));
  return enabled ? [{ id, label, description, category }] : [];
};
