import { anotar } from '../compartido/anotar.js';
import { yaDicho } from './ayudantes.js';
import { decirQueSiHay, pedirSesion } from './ayudantes-tarjeta.js';

export const avisarDeLaSesion = async (verCuenta, chat, texto) => {
  const tarjeta = pedirSesion(chat, texto);
  const { loggedIn } = await verCuenta();
  if (loggedIn) decirQueSiHay(chat, tarjeta);
};

export const avisarDelMotivo = async (verCuenta, chat, texto) => {
  if (texto && !yaDicho(chat.piezas, texto)) anotar(chat, [{ kind: 'text', id: `err-${Date.now()}-${chat.piezas.length}`, text: `⚠️ No se pudo completar: ${texto}`, ts: null }]);
  const { ok, loggedIn } = await verCuenta();
  if (ok && !loggedIn && !chat.tarjeta) pedirSesion(chat, texto);
};
