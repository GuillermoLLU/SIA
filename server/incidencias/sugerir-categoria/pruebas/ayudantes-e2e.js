import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { carpetaTemporal } from '../../compartido/pruebas/ayudantes.js';
import { COPILOT_FALSO } from './constantes-e2e.js';

export const conCopilotFalso = (t) => {
  const carpeta = carpetaTemporal(t);
  const guion = fileURLToPath(COPILOT_FALSO);
  fs.writeFileSync(path.join(carpeta, 'copilot.cmd'), `@"${process.execPath}" "${guion}" %*\r\n`);
  fs.writeFileSync(path.join(carpeta, 'copilot'), `#!/bin/sh\nexec "${process.execPath}" "${guion}" "$@"\n`, { mode: 0o755 });
  return { PATH: `${carpeta}${path.delimiter}${process.env.PATH}` };
};
