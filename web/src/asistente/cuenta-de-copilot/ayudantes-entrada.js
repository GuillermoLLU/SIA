import { sinRepetir } from '../../ui/sin-repetir.js';
import { recargar } from './ayudantes-cuenta.js';
import { decir } from './ayudantes-vista.js';
import { CANCELADA, CANCELAR, DENTRO, ENTRADA, GITHUB, METELO, PIDIENDO, SONDEO_MS } from './constantes.js';

const dejarDeSeguir = (vista) => {
  clearInterval(vista.sondeo);
  vista.sondeo = null;
  vista.pasos.hidden = true;
  vista.entrar.disabled = false;
};

const acabar = async (vista, { ok, error }) => {
  dejarDeSeguir(vista);
  if (ok) vista.toast(DENTRO);
  const recarga = recargar(vista);
  if (error && error !== CANCELADA) decir(vista, error, 'bad');
  await recarga;
};

const ensenarPasos = (vista, { code, url }) => {
  if (!vista.pasos.hidden) return;
  vista.codigo.textContent = code;
  vista.github.href = url ?? GITHUB;
  vista.pasos.hidden = false;
  decir(vista, METELO);
};

const mirar = async (vista) => {
  const entrada = await vista.api(ENTRADA).catch(() => null);
  if (!entrada || !vista.sondeo) return;
  if (!entrada.running) await acabar(vista, entrada);
  else if (entrada.code) ensenarPasos(vista, entrada);
};

const seguir = (vista, entrada) => {
  vista.entrar.disabled = true;
  vista.sondeo ??= setInterval(sinRepetir(() => mirar(vista)), SONDEO_MS);
  if (entrada.code) ensenarPasos(vista, entrada);
  else decir(vista, PIDIENDO);
};

const seguirLaQueHaya = async (vista) => {
  if (vista.sondeo) return;
  const entrada = await vista.api(ENTRADA).catch(() => null);
  if (entrada?.running) seguir(vista, entrada);
};

export const abrir = async (vista) => {
  await seguirLaQueHaya(vista);
  await recargar(vista);
};

export const entrar = async (vista) => {
  vista.entrar.disabled = true;
  decir(vista, PIDIENDO);
  try {
    const entrada = await vista.api(ENTRADA, { method: 'POST' });
    if (entrada.running) return seguir(vista, entrada);
    await acabar(vista, entrada);
  } catch (error) {
    vista.entrar.disabled = false;
    decir(vista, error.message, 'bad');
  }
};

export const cancelar = async (vista) => {
  await vista.api(CANCELAR, { method: 'POST' }).catch(() => null);
  dejarDeSeguir(vista);
  await recargar(vista);
};
