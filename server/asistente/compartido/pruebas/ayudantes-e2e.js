import fs from 'node:fs';
import path from 'node:path';
import { setTimeout as dormir } from 'node:timers/promises';
import { abrirBridge } from '../../../shared/pruebas/ayudantes-e2e.js';
import { AUTORIZADO, CUENTA, ESPERA_MS, QUIEN_USA_COPILOT, SONDEO_MS } from './constantes.js';

const ponerCopilot = (carpeta) => {
  fs.mkdirSync(carpeta);
  fs.writeFileSync(path.join(carpeta, 'copilot'), `#!${process.execPath}\nimport(${JSON.stringify(new URL('./copilot-falso.js', import.meta.url).href)});\n`, { mode: 0o755 });
};

export const abrirConCopilot = async (t, cuenta = null) => {
  const sitio = {};
  const entorno = (casa) => {
    sitio.casa = casa;
    ponerCopilot(path.join(casa, 'bin'));
    if (cuenta) fs.writeFileSync(path.join(casa, CUENTA), JSON.stringify(cuenta));
    return { PATH: `${path.join(casa, 'bin')}${path.delimiter}${process.env.PATH}` };
  };
  const { pedir, token } = await abrirBridge(t, QUIEN_USA_COPILOT, { entorno });
  return {
    pedir: (ruta, metodo) => pedir(`/providers/copilot${ruta}`, { token, metodo }),
    autorizar: () => fs.writeFileSync(path.join(sitio.casa, AUTORIZADO), ''),
    hayCuenta: () => fs.existsSync(path.join(sitio.casa, CUENTA)),
  };
};

export const esperarA = async (condicion) => {
  const limite = Date.now() + ESPERA_MS;
  while (!await condicion()) {
    if (Date.now() > limite) throw new Error('no ha pasado a tiempo');
    await dormir(SONDEO_MS);
  }
};
