import fs from 'node:fs';
import path from 'node:path';
import { abrirBridge } from '../../../shared/pruebas/ayudantes-e2e.js';
import { vivo } from './ayudantes.js';
import { AUTORIZADO, CUENTA, DE_LA_ENTRADA, QUIEN_USA_COPILOT, RECIBIDO, SUELTA } from './constantes.js';

const ponerCopilot = (carpeta) => {
  fs.mkdirSync(carpeta);
  fs.writeFileSync(path.join(carpeta, 'copilot'), `#!${process.execPath}\nimport(${JSON.stringify(new URL('./copilot-falso.js', import.meta.url).href)});\n`, { mode: 0o755 });
};

const lineas = (fichero) => (fs.existsSync(fichero) ? fs.readFileSync(fichero, 'utf8').trim().split('\n').map((linea) => JSON.parse(linea)) : []);

export const abrirConCopilot = async (t, cuenta = null, { usuario = QUIEN_USA_COPILOT, preparar = () => {} } = {}) => {
  const sitio = {};
  const entorno = (casa) => {
    sitio.casa = casa;
    ponerCopilot(path.join(casa, 'bin'));
    preparar(casa);
    if (cuenta) fs.writeFileSync(path.join(casa, CUENTA), JSON.stringify(cuenta));
    return { PATH: `${path.join(casa, 'bin')}${path.delimiter}${process.env.PATH}` };
  };
  const { pedir, socket, token, cerrar } = await abrirBridge(t, usuario, { entorno });
  return {
    pedir: (ruta, metodo) => pedir(`/providers/copilot${ruta}`, { token, metodo }),
    autorizar: () => fs.writeFileSync(path.join(sitio.casa, AUTORIZADO), ''),
    cerrar,
    pedirA: (ruta, opciones) => pedir(ruta, { token, ...opciones }),
    direccionDelSocket: `${socket}/?a=${token}`,
    ponerFichero: (nombre, datos) => {
      const ruta = path.join(sitio.casa, nombre);
      fs.writeFileSync(ruta, datos);
      return ruta;
    },
    recibido: () => lineas(path.join(sitio.casa, RECIBIDO)),
    entradaViva: () => vivo(Number(fs.readFileSync(path.join(sitio.casa, DE_LA_ENTRADA), 'utf8'))),
    entradaSuelta: () => fs.existsSync(path.join(sitio.casa, SUELTA)),
    hayCuenta: () => fs.existsSync(path.join(sitio.casa, CUENTA)),
  };
};
