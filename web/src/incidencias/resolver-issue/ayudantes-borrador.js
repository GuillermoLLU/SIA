import { guardarBorrador } from './ayudantes-bridge.js';
import { camposDe } from '../compartido/ayudantes-ventana.js';
import { marcarElBorrador } from './ayudantes-formulario.js';
import { localCorta } from './ayudantes-reglas.js';
import { AUTOGUARDADO_MS } from './constantes.js';

export const enCola = (r, trabajo) => {
  r.guardando = r.guardando.then(trabajo);
  return r.guardando;
};

export const guardarYa = (r, f) => {
  const id = r.abierta;
  const campos = camposDe(f);
  return enCola(r, () => guardarBorrador(r.api, id, campos).then(({ at }) => marcarElBorrador(f, `Borrador guardado ${localCorta(at)}`), (error) => marcarElBorrador(f, `No se ha podido guardar el borrador: ${error.message}`)));
};

export const programarGuardado = (r, f) => {
  clearTimeout(r.autoguardado?.temporizador);
  const guardar = () => {
    r.autoguardado = null;
    guardarYa(r, f);
  };
  r.autoguardado = { temporizador: setTimeout(guardar, AUTOGUARDADO_MS), guardar };
};

export const guardarLoPendiente = (r) => {
  if (!r.autoguardado) return;
  clearTimeout(r.autoguardado.temporizador);
  r.autoguardado.guardar();
};
