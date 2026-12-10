// La config personal en disco: ~/.sia/config.json, por máquina y fuera del
// proyecto, con permisos 0600. Se lee entera y se escribe entera; cada cambio
// parte de lo que hay en el fichero para no pisar lo que guardan otros
// (sesiones, candado…).
import fs from 'node:fs';
import path from 'node:path';
import { migrate } from './personal-config.js';

export const createConfigStore = (file) => {
  const read = () => {
    try {
      const datos = JSON.parse(fs.readFileSync(file));
      return datos && typeof datos === 'object' && !Array.isArray(datos) ? datos : {};
    } catch { return {}; }
  };
  const write = (cfg) => {
    fs.mkdirSync(path.dirname(file), { recursive: true });
    fs.closeSync(fs.openSync(file, 'a'));
    fs.chmodSync(file, 0o600);
    fs.writeFileSync(file, JSON.stringify(cfg, null, 2));
  };
  const patch = (changes) => write({ ...read(), ...changes });
  // formatos de versiones anteriores, al arrancar
  const migrated = migrate(read());
  if (migrated) { write(migrated); console.log('[sia] config personal puesta al día'); }
  return { read, write, patch };
};
