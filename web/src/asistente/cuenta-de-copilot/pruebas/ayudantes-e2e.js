import fs from 'node:fs';
import path from 'node:path';
import { abrirSia } from '../../../ui/pruebas/ayudantes-e2e.js';
import { conMarca } from '../../../ui/pruebas/ayudantes-marcas.js';
import { AUTORIZADO, FICHERO_CUENTA, QUIEN_USA_COPILOT } from './constantes.js';

const ponerCopilot = (carpeta) => {
  fs.mkdirSync(carpeta);
  fs.writeFileSync(path.join(carpeta, 'copilot'), `#!${process.execPath}\nimport(${JSON.stringify(new URL('./copilot-falso.js', import.meta.url).href)});\n`, { mode: 0o755 });
};

export const abrirProveedores = async (t, { conCuenta = false } = {}) => {
  const sitio = {};
  const entorno = (casa) => {
    sitio.casa = casa;
    ponerCopilot(path.join(casa, 'bin'));
    if (conCuenta) fs.writeFileSync(path.join(casa, FICHERO_CUENTA), '');
    return { PATH: `${path.join(casa, 'bin')}${path.delimiter}${process.env.PATH}` };
  };
  const { pagina, errores } = await abrirSia(t, { usuario: QUIEN_USA_COPILOT, entorno });
  await pagina.click(conMarca('abrir-configuracion'));
  await pagina.click(conMarca('abrir-proveedores'));
  return { pagina, errores, autorizar: () => fs.writeFileSync(path.join(sitio.casa, AUTORIZADO), '') };
};
