import fs from 'node:fs';
import path from 'node:path';

export const ponerSkill = (carpeta, id, texto) => {
  fs.mkdirSync(path.join(carpeta, id));
  fs.writeFileSync(path.join(carpeta, id, 'SKILL.md'), texto);
};
