import { motivoDe } from '../compartido/motivo.js';
import { PROTOCOLO, SIN_SESION } from './constantes.js';
import { modeloDeInicio, modelosDe } from './modelos.js';
import { otroProtocolo } from './protocolo.js';
import { datosDeLaSesion, datosDelModelo } from './sesion.js';

const avisarSinParar = (peticion, que) => peticion.catch((error) => console.warn(`[sia] Copilot no ha hecho ${que}: ${motivoDe(error)}`));

const saludar = async (chat) => {
  const saludo = await chat.pedir('connect').catch(() => chat.pedir('ping'));
  const otro = otroProtocolo(saludo);
  if (otro !== null) console.warn(`[sia] Copilot habla el protocolo ${otro} y SIA el ${PROTOCOLO}; si algo falla, actualiza SIA`);
};

const exigirSesion = async (chat) => {
  const cuenta = await chat.pedir('auth.getStatus');
  if (!cuenta?.isAuthenticated) throw Object.assign(new Error(SIN_SESION), { sinSesion: true });
};

const listaDe = (peticion, campo) => peticion.then((respuesta) => modelosDe(respuesta?.[campo]), () => []);

const ponerModelos = async (chat) => {
  const { sessionId } = chat;
  const deLaSesion = await listaDe(chat.pedir('session.model.list', { sessionId }), 'list');
  chat.modelos = deLaSesion.length ? deLaSesion : await listaDe(chat.pedir('models.list'), 'models');
  const modelo = modeloDeInicio(chat.modelos);
  if (!modelo) return;
  chat.modelo = modelo.id;
  await avisarSinParar(chat.pedir('session.model.switchTo', datosDelModelo({ sessionId, modelo })), 'session.model.switchTo');
};

export const preparar = async (chat, { cwd, mcp }) => {
  const { sessionId } = chat;
  await saludar(chat);
  await exigirSesion(chat);
  await chat.pedir('session.create', datosDeLaSesion({ sessionId, cwd, mcp }));
  await avisarSinParar(chat.pedir('session.permissions.setApproveAll', { sessionId, enabled: true }), 'session.permissions.setApproveAll');
  await ponerModelos(chat);
};
