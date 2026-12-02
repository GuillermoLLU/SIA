import fs from 'node:fs';
import { ID_DE_SKILL } from '../compartido/constantes.js';

export const borradores = (carpeta) => (fs.existsSync(carpeta) ? fs.readdirSync(carpeta, { withFileTypes: true }).filter((entrada) => entrada.isDirectory() && ID_DE_SKILL.test(entrada.name)).map((entrada) => entrada.name) : []);
