import { guardarBorrador } from './ayudantes-bridge.js';
import { camposDe } from '../compartido/ayudantes-ventana.js';
import { marcarElBorrador } from './ayudantes-formulario.js';
import { localCorta } from './ayudantes-textos.js';
import { AUTOGUARDADO_MS } from './constantes.js';

const enCola = (e, trabajo) => {
  e.guardando = e.guardando.then(trabajo);
  return e.guardando;
};

export const guardarYa = (e, f) => {
  const id = e.abierta;
  const campos = camposDe(f);
  return enCola(e, () => guardarBorrador(e.api, id, campos).then(({ at }) => marcarElBorrador(f, `Borrador guardado ${localCorta(at)}`), (error) => marcarElBorrador(f, `No se ha podido guardar el borrador: ${error.message}`)));
};

export const programarGuardado = (e, f) => {
  clearTimeout(e.autoguardado?.temporizador);
  const guardar = () => {
    e.autoguardado = null;
    guardarYa(e, f);
  };
  e.autoguardado = { temporizador: setTimeout(guardar, AUTOGUARDADO_MS), guardar };
};

export const guardarLoPendiente = (e) => {
  if (!e.autoguardado) return;
  clearTimeout(e.autoguardado.temporizador);
  e.autoguardado.guardar();
};
