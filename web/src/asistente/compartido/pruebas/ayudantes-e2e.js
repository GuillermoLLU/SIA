import fs from 'node:fs';
import path from 'node:path';
import { abrirSia } from '../../../ui/pruebas/ayudantes-e2e.js';
import { conMarca } from '../../../ui/pruebas/ayudantes-marcas.js';
import { ESPERA, QUIEN_CHATEA, RECIBIDO, RESPUESTAS } from './constantes.js';

const ponerCopilot = (carpeta) => {
  fs.mkdirSync(carpeta);
  fs.writeFileSync(path.join(carpeta, 'copilot'), `#!${process.execPath}\nimport(${JSON.stringify(new URL('./copilot-falso.js', import.meta.url).href)});\n`, { mode: 0o755 });
};

const lineas = (fichero) => (fs.existsSync(fichero) ? fs.readFileSync(fichero, 'utf8').trim().split('\n').map((linea) => JSON.parse(linea)) : []);

export const escribir = async (pagina, texto) => {
  await pagina.fill(conMarca('caja-del-chat'), texto);
  await pagina.press(conMarca('caja-del-chat'), 'Enter');
};

export const abrirConCopilot = async (t, { respuestas = {}, entorno = () => ({}), ...opciones }) => {
  const sitio = {};
  const responder = (resultados) => fs.writeFileSync(path.join(sitio.casa, RESPUESTAS), JSON.stringify(resultados));
  const conCopilot = (casa) => {
    sitio.casa = casa;
    ponerCopilot(path.join(casa, 'bin'));
    responder(respuestas);
    return { PATH: `${path.join(casa, 'bin')}${path.delimiter}${process.env.PATH}`, ...entorno(casa) };
  };
  const { pagina, errores } = await abrirSia(t, { ...opciones, entorno: conCopilot });
  const recibido = () => lineas(path.join(sitio.casa, RECIBIDO));
  return {
    pagina,
    errores,
    recibido,
    responder,
    lanzados: () => recibido().filter(({ method }) => method === 'lanzado').map(({ pid }) => pid),
    dichos: () => recibido().filter(({ method }) => method === 'session.send').map(({ params }) => params.displayPrompt ?? params.prompt),
    hasta: (comprobar) => t.waitFor(comprobar, ESPERA),
  };
};

export const abrirPortada = (t, respuestas) => abrirConCopilot(t, { usuario: QUIEN_CHATEA, respuestas });

export const preguntar = async (pagina, texto) => {
  await pagina.fill(conMarca('preguntar'), texto);
  await pagina.press(conMarca('preguntar'), 'Enter');
};

export const abrirChat = async (t, respuestas) => {
  const chat = await abrirPortada(t, respuestas);
  await preguntar(chat.pagina, 'hola');
  await chat.pagina.locator(conMarca('mensaje-mio')).waitFor();
  return { ...chat, decir: (guion) => escribir(chat.pagina, JSON.stringify(guion)) };
};

export const enOtraPestana = async (pagina) => {
  const otra = await pagina.context().newPage();
  await otra.goto(pagina.url());
  return otra;
};

export const conCortes = async (pagina) => {
  const abiertos = new Set();
  let cortado = false;
  await pagina.routeWebSocket(/\?a=/, (socket) => {
    abiertos.add(socket);
    if (cortado) socket.close();
    else socket.connectToServer();
  });
  await pagina.reload();
  return {
    cortar: async () => {
      cortado = true;
      await Promise.all([...abiertos].map((socket) => socket.close()));
      abiertos.clear();
    },
    volver: () => {
      cortado = false;
    },
  };
};
