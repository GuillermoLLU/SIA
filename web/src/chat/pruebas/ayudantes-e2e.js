import fs from 'node:fs';
import path from 'node:path';
import { setTimeout as dormir } from 'node:timers/promises';
import { conMarca } from '../../ui/pruebas/ayudantes-marcas.js';
import { ADELANTE, ESPERA_MS, RECIBIDO, SONDEO_MS } from './constantes-copilot.js';

const ponerCopilot = (carpeta) => {
  fs.mkdirSync(carpeta);
  fs.writeFileSync(path.join(carpeta, 'copilot'), `#!${process.execPath}\nimport(${JSON.stringify(new URL('./copilot-falso.js', import.meta.url).href)});\n`, { mode: 0o755 });
};

const lineas = (fichero) => (fs.existsSync(fichero) ? fs.readFileSync(fichero, 'utf8').trim().split('\n').map((linea) => JSON.parse(linea)) : []);

export const conCopilot = () => {
  const sitio = {};
  return {
    entorno: (casa) => {
      sitio.casa = casa;
      ponerCopilot(path.join(casa, 'bin'));
      return { PATH: `${path.join(casa, 'bin')}${path.delimiter}${process.env.PATH}` };
    },
    arrancar: () => fs.writeFileSync(path.join(sitio.casa, ADELANTE), ''),
    recibidos: () => lineas(path.join(sitio.casa, RECIBIDO)),
  };
};

export const esperarA = async (condicion) => {
  const limite = Date.now() + ESPERA_MS;
  while (!await condicion()) {
    if (Date.now() > limite) throw new Error('no ha pasado a tiempo');
    await dormir(SONDEO_MS);
  }
};

export const preguntar = async (pagina, texto) => {
  await pagina.fill(conMarca('preguntar'), texto);
  await pagina.press(conMarca('preguntar'), 'Enter');
};

export const ordenar = async (pagina, texto) => {
  await pagina.keyboard.press('ControlOrMeta+k');
  await pagina.fill(conMarca('describir-skill'), texto);
  await pagina.press(conMarca('describir-skill'), 'Enter');
};
