import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { FALSO, PEDIDAS } from './constantes.js';

export const conCopilotFalso = (casa) => {
  const bin = path.join(casa, 'bin');
  fs.mkdirSync(bin);
  fs.writeFileSync(path.join(bin, 'copilot'), `#!${process.execPath}\nimport(${JSON.stringify(FALSO.href)});\n`, { mode: 0o755 });
  fs.writeFileSync(path.join(bin, 'copilot.cmd'), `@"${process.execPath}" "${fileURLToPath(FALSO)}" %*\r\n`);
  return { PATH: `${bin}${path.delimiter}${process.env.PATH}` };
};

export const traduccionesPedidas = (casa) => fs.readFileSync(path.join(casa, PEDIDAS), 'utf8').trim().split('\n');
