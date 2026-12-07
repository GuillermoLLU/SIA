// Dónde guarda el Remedy falso lo suyo: en <dir> de este ordenador, nunca en
// el repositorio. datos.json son las incidencias, sus notas y su historial;
// original.json, cómo estaban al cargarlas (para ver qué ha cambiado desde SIA);
// usuarios.json, quién entra y con qué permiso (si no existe, se crea con una
// persona de cada permiso, para probar).
import nodeFs from 'node:fs';
import path from 'node:path';
import { csvReader } from '../../shared/csv.js';
import { checkUsers } from './sessions.js';

export const DEFAULT_USERS = {
  escritura: { password: 'escritura', access: 'write' },
  lectura: { password: 'lectura', access: 'read' },
  'sin-permiso': { password: 'sin-permiso', access: 'none' },
};

export const createFiles = (dir, fs = nodeFs) => {
  const dataFile = path.join(dir, 'datos.json');
  const usersFile = path.join(dir, 'usuarios.json');
  const originalFile = path.join(dir, 'original.json');
  const readJson = (file) => (fs.existsSync(file) ? JSON.parse(fs.readFileSync(file, 'utf8')) : null);
  const write = (file, obj) => {
    fs.mkdirSync(dir, { recursive: true });
    fs.writeFileSync(`${file}.tmp`, JSON.stringify(obj, null, 1));
    fs.renameSync(`${file}.tmp`, file);
  };

  return {
    dir,
    // los datos guardados, o null si aún no hay
    readData: () => readJson(dataFile),
    writeData: (data) => write(dataFile, data),
    readOriginal: () => readJson(originalFile),
    writeOriginal: (data) => write(originalFile, data),
    readUsers() {
      if (!fs.existsSync(usersFile)) write(usersFile, DEFAULT_USERS);
      return checkUsers(JSON.parse(fs.readFileSync(usersFile, 'utf8')));
    },
    // cada fila del CSV, leído por trozos (puede ser el de todo el año)
    async readCsv(file, onRow) {
      const reader = csvReader(onRow);
      for await (const chunk of fs.createReadStream(file, { encoding: 'utf8' })) reader.push(chunk);
      reader.end();
    },
  };
};
