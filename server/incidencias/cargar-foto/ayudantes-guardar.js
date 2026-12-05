import fs from 'node:fs';
import path from 'node:path';
import { fotoDelCsv } from './ayudantes-foto.js';

const guardarFoto = (fichero, foto) => {
  fs.mkdirSync(path.dirname(fichero), { recursive: true });
  fs.writeFileSync(`${fichero}.tmp`, JSON.stringify(foto));
  fs.renameSync(`${fichero}.tmp`, fichero);
};

export const cargarFoto = async (fichero, trozos, nombre) => {
  const foto = await fotoDelCsv(trozos, new Date());
  guardarFoto(fichero, foto);
  return { file: nombre, taken: foto.taken, issues: foto.issues.length };
};
