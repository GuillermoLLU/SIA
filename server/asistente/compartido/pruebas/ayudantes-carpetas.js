import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

export const carpetaTemporal = (t) => {
  const carpeta = fs.mkdtempSync(path.join(os.tmpdir(), 'sia-asistente-'));
  t.after(() => fs.rmSync(carpeta, { recursive: true, force: true }));
  return carpeta;
};
