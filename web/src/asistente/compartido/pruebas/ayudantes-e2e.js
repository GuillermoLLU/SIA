import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { abrirSia } from '../../../ui/pruebas/ayudantes-e2e.js';
import { conMarca } from '../../../ui/pruebas/ayudantes-marcas.js';
import { ESPERA, QUIEN_CHATEA, RECIBIDO, SIN_CUENTA } from './constantes.js';

const ponerCopilot = (carpeta) => {
  fs.mkdirSync(carpeta);
  fs.writeFileSync(path.join(carpeta, 'copilot'), `#!${process.execPath}\nimport(${JSON.stringify(new URL('./copilot-falso.js', import.meta.url).href)});\n`, { mode: 0o755 });
};

const lineas = (fichero) => (fs.existsSync(fichero) ? fs.readFileSync(fichero, 'utf8').trim().split('\n').map((linea) => JSON.parse(linea)) : []);

export const escribir = async (pagina, texto) => {
  await pagina.fill(conMarca('caja-del-chat'), texto);
  await pagina.press(conMarca('caja-del-chat'), 'Enter');
};

export const abrirPortada = async (t) => {
  const sitio = {};
  const entorno = (casa) => {
    sitio.casa = casa;
    ponerCopilot(path.join(casa, 'bin'));
    return { PATH: `${path.join(casa, 'bin')}${path.delimiter}${process.env.PATH}` };
  };
  const { pagina, errores } = await abrirSia(t, { usuario: QUIEN_CHATEA, entorno });
  const recibido = () => lineas(path.join(sitio.casa, RECIBIDO));
  return {
    pagina,
    errores,
    recibido,
    dichos: () => recibido().filter(({ method }) => method === 'session.send').map(({ params }) => params.displayPrompt ?? params.prompt),
    sinCuenta: () => fs.writeFileSync(path.join(sitio.casa, SIN_CUENTA), ''),
    conCuenta: () => fs.rmSync(path.join(sitio.casa, SIN_CUENTA)),
    hasta: (comprobar) => t.waitFor(comprobar, ESPERA),
    hastaRecibir: (condicion) => t.waitFor(() => {
      const hallado = recibido().find(condicion);
      assert.ok(hallado);
      return hallado;
    }, ESPERA),
  };
};

export const abrirChat = async (t, pregunta = 'hola') => {
  const chat = await abrirPortada(t);
  await chat.pagina.fill(conMarca('preguntar'), pregunta);
  await chat.pagina.press(conMarca('preguntar'), 'Enter');
  await chat.pagina.locator(conMarca('mensaje-mio')).waitFor();
  return { ...chat, decir: (guion) => escribir(chat.pagina, JSON.stringify(guion)) };
};
