import fs from 'node:fs';
import { skillsDe } from './ayudantes-ficheros.js';
import { ESQUEMA, SKILLS_COMUNES } from './constantes.js';
import { sqlDeMontaje } from './montaje.js';

try {
  process.stdout.write(sqlDeMontaje(process.argv.slice(2), fs.readFileSync(ESQUEMA, 'utf8'), skillsDe(SKILLS_COMUNES)));
} catch (error) {
  console.error(`✗ ${error.message}`);
  process.exitCode = 1;
}
