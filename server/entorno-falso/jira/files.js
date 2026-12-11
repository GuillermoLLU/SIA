// Dónde guarda el Jira falso lo suyo: en <dir> de este ordenador, nunca en el repositorio.
// datos.json son los tickets (la copia del Jira real y lo que se cambie desde SIA); original.json,
// cómo estaban al copiarlos; tokens.json, los tokens con los que se entra y con qué permiso (si no
// existe, se crea con uno de cada, para probar: el de escritura es el que se pone en SIA).
import nodeFs from 'node:fs';
import path from 'node:path';

export const DEFAULT_TOKENS = {
  escritura: { name: 'escritura', displayName: 'Escritura (Jira falso)', access: 'write' },
  lectura: { name: 'lectura', displayName: 'Lectura (Jira falso)', access: 'read' },
  'sin-permiso': { name: 'sin-permiso', displayName: 'Sin permiso (Jira falso)', access: 'none' },
};
const ACCESS = new Set(['write', 'read', 'none']);

export const checkTokens = (tokens) => {
  for (const [token, t] of Object.entries(tokens || {})) {
    if (!t?.name || !ACCESS.has(t.access)) throw new Error(`tokens.json: el token «${token}» necesita name y access (write, read o none)`);
  }
  return tokens;
};

export const createJiraFiles = (dir, fs = nodeFs) => {
  const file = (name) => path.join(dir, name);
  const readJson = (name) => (fs.existsSync(file(name)) ? JSON.parse(fs.readFileSync(file(name), 'utf8')) : null);
  const write = (name, obj) => {
    fs.mkdirSync(dir, { recursive: true });
    fs.writeFileSync(`${file(name)}.tmp`, JSON.stringify(obj, null, 1));
    fs.renameSync(`${file(name)}.tmp`, file(name));
  };
  return {
    dir,
    readData: () => readJson('datos.json'),
    writeData: (data) => write('datos.json', data),
    readOriginal: () => readJson('original.json'),
    writeOriginal: (data) => write('original.json', data),
    readTokens() {
      if (!fs.existsSync(file('tokens.json'))) write('tokens.json', DEFAULT_TOKENS);
      return checkTokens(readJson('tokens.json'));
    },
  };
};
