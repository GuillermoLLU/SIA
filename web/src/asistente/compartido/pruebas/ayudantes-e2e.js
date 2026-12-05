import { abrirConCopilot } from '../../../ui/pruebas/ayudantes-e2e-copilot.js';
import { conMarca } from '../../../ui/pruebas/ayudantes-marcas.js';
import { QUIEN_CHATEA } from './constantes.js';

export const escribir = async (pagina, texto) => {
  await pagina.fill(conMarca('caja-del-chat'), texto);
  await pagina.press(conMarca('caja-del-chat'), 'Enter');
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
