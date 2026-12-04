import { issueDelBridge } from './ayudantes-bridge.js';
import { partesDe } from './ayudantes-partes.js';
import { AL_ARRANCAR_EL_CHAT, FILA } from './constantes.js';

export const cerrarElChat = (a) => {
  a.chat?.dispose();
  a.chat = null;
};

const montarElChat = (a, issue) => {
  const hueco = a.pantalla.huecoDelChat();
  hueco?.addEventListener(AL_ARRANCAR_EL_CHAT, a.alArrancarElChat);
  a.chat = hueco ? a.abrirChat(hueco, issue) : null;
};

const pintar = (a, abierta) => {
  a.issue = abierta.issue;
  a.alAbrir();
  cerrarElChat(a);
  a.pantalla.abrir(partesDe(a, abierta, new Date()));
  montarElChat(a, abierta.issue);
  a.raiz.scrollTop = 0;
};

export const abrir = async (a, id) => pintar(a, await issueDelBridge(a.api, id));

export const alPulsar = (a, e) => {
  const fila = e.target.closest(FILA);
  if (!fila || a.abriendo) return;
  a.abriendo = abrir(a, fila.dataset.id).catch((err) => a.avisarDelFallo(err.message)).finally(() => { a.abriendo = null; });
};
