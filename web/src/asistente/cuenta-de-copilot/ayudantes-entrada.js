import { sinRepetir } from '../../ui/sin-repetir.js';
import { recargar } from './ayudantes-cuenta.js';
import { decir } from './ayudantes-vista.js';
import { CANCELADA, CANCELAR, DENTRO, ENTRADA, GITHUB, METELO, PIDIENDO, SIN_CODIGO, SONDEO_MS } from './constantes.js';

const cerrarPasos = (vista) => {
  clearInterval(vista.sondeo);
  vista.pasos.hidden = true;
  vista.entrar.disabled = false;
};

const acabar = async (vista, { ok, error }) => {
  cerrarPasos(vista);
  if (ok) vista.toast(DENTRO);
  await recargar(vista);
  if (error && error !== CANCELADA) decir(vista, error, 'bad');
};

const mirar = async (vista) => {
  const entrada = await vista.api(ENTRADA).catch(() => null);
  if (entrada && !entrada.running) await acabar(vista, entrada);
};

const ensenarPasos = (vista, { code, url }) => {
  vista.codigo.textContent = code;
  vista.github.href = url ?? GITHUB;
  vista.pasos.hidden = false;
  vista.entrar.disabled = true;
  decir(vista, METELO);
  clearInterval(vista.sondeo);
  vista.sondeo = setInterval(sinRepetir(() => mirar(vista)), SONDEO_MS);
};

const sinCodigo = async (vista, { running, error }) => {
  decir(vista, error ?? SIN_CODIGO, 'bad');
  if (running) await vista.api(CANCELAR, { method: 'POST' });
};

export const abrir = async (vista) => {
  cerrarPasos(vista);
  await recargar(vista);
  const entrada = await vista.api(ENTRADA).catch(() => ({}));
  if (entrada.running && entrada.code) ensenarPasos(vista, entrada);
};

export const entrar = async (vista) => {
  vista.entrar.disabled = true;
  decir(vista, PIDIENDO);
  try {
    const entrada = await vista.api(ENTRADA, { method: 'POST' });
    if (entrada.running && entrada.code) return ensenarPasos(vista, entrada);
    await sinCodigo(vista, entrada);
  } catch (error) {
    decir(vista, error.message, 'bad');
  }
  vista.entrar.disabled = false;
};

export const cancelar = async (vista) => {
  await vista.api(CANCELAR, { method: 'POST' }).catch(() => null);
  cerrarPasos(vista);
  await recargar(vista);
};
