import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

export const ficheroDePrueba = (t, contenido) => {
  const carpeta = fs.mkdtempSync(path.join(os.tmpdir(), 'sia-config-'));
  t.after(() => fs.rmSync(carpeta, { recursive: true, force: true }));
  const fichero = path.join(carpeta, '.sia', 'config.json');
  if (contenido !== undefined) {
    fs.mkdirSync(path.dirname(fichero), { recursive: true });
    fs.writeFileSync(fichero, typeof contenido === 'string' ? contenido : JSON.stringify(contenido));
  }
  return fichero;
};

export const enDisco = (fichero) => JSON.parse(fs.readFileSync(fichero, 'utf8'));

export const permisos = (fichero) => fs.statSync(fichero).mode & 0o777;

export const avisos = (t) => t.mock.method(console, 'log', () => {});
