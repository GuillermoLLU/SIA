import fs from 'node:fs';
import path from 'node:path';
import { setTimeout as dormir } from 'node:timers/promises';
import { abrirSia } from '../../ui/pruebas/ayudantes-e2e.js';
import { conMarca } from '../../ui/pruebas/ayudantes-marcas.js';
import { ADELANTE, ESPERA_MS, LANZADOS, PUESTOS, QUIEN_CHATEA, RECIBIDO, SONDEO_MS } from './constantes-copilot.js';

const ponerCopilot = (carpeta) => {
  fs.mkdirSync(carpeta);
  fs.writeFileSync(path.join(carpeta, 'copilot'), `#!${process.execPath}\nimport(${JSON.stringify(new URL('./copilot-falso.js', import.meta.url).href)});\n`, { mode: 0o755 });
};

const vivo = (pid) => {
  try {
    return process.kill(pid, 0);
  } catch {
    return false;
  }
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
    modelos: () => lineas(path.join(sitio.casa, PUESTOS)),
    vivos: () => lineas(path.join(sitio.casa, LANZADOS)).filter(vivo).length,
    lanzados: () => lineas(path.join(sitio.casa, LANZADOS)).length,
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

export const escribir = async (pagina, texto) => {
  await pagina.fill(conMarca('caja-del-chat'), texto);
  await pagina.press(conMarca('caja-del-chat'), 'Enter');
};

export const cerrarDialogo = async (pagina) => {
  await pagina.locator(conMarca('caja-del-dialogo')).waitFor();
  await pagina.keyboard.press('Escape');
  await pagina.locator(conMarca('dialogo')).waitFor({ state: 'hidden' });
};

export const enOtraPestana = async (pagina) => {
  const otra = await pagina.context().newPage();
  await otra.goto(pagina.url());
  return otra;
};

export const cerrarChat = async (pagina) => {
  await pagina.click(conMarca('nuevo-chat'));
  await pagina.click(conMarca('aceptar'));
};

export const mensajes = (pagina, cuales) => pagina.locator(conMarca(`mensaje-${cuales}`)).allInnerTexts();

export const abrirChat = async (t, copilot, pregunta) => {
  const { pagina, errores } = await abrirSia(t, { usuario: QUIEN_CHATEA, entorno: copilot.entorno });
  copilot.arrancar();
  await preguntar(pagina, pregunta);
  await pagina.locator(conMarca('caja-del-chat')).waitFor();
  return { pagina, errores };
};
