import { hijasDelBridge } from './ayudantes-bridge.js';
import { sigueLaCadena } from './ayudantes-reglas.js';
import { cuerpoHtml } from './ayudantes-vista.js';
import { CONTINUAR, HIJAS_RESUELTAS, PREGUNTA } from './constantes.js';

const acabar = async (s) => {
  Object.assign(s, { cola: null, actual: null });
  await s.alAcabar();
};

const siguiente = async (s) => {
  const [hija, ...resto] = s.cola;
  if (!hija) {
    await acabar(s);
    return s.avisar(HIJAS_RESUELTAS);
  }
  Object.assign(s, { cola: resto, actual: hija });
  await s.abrirIssue(hija);
  return s.abrirResolver();
};

const preguntar = async (s, id) => {
  const hijas = await hijasDelBridge(s.api, id);
  return hijas.children.length > 0 && await s.dialogos.open({ title: PREGUNTA, centered: true, okLabel: CONTINUAR, bodyHTML: cuerpoHtml(hijas) }) ? hijas.children : null;
};

const seguir = async (s, id) => {
  s.cerrarVentana();
  if (sigueLaCadena(s, id)) return siguiente(s);
  const cola = await preguntar(s, id);
  if (!cola) return acabar(s);
  s.cola = cola;
  return siguiente(s);
};

export const alResolver = (s, id) => seguir(s, id).catch(async (error) => {
  s.avisar(error.message);
  await acabar(s);
});
