import { codigoDe, motivoDeSalida } from './ayudantes-entrada.js';
import { CADUCADA, ENTRAR, MAX_DICHO, PLAZO_MS } from './constantes.js';
import { motivoDe } from './motivo.js';

export const entradaNueva = ({ lanzar, alEntrar }) => {
  const estado = { running: true, ok: false, error: null, url: null, code: null };
  const lista = Promise.withResolvers();
  const proceso = lanzar(ENTRAR);
  let dicho = '';
  const acabar = (fin) => {
    if (!estado.running) return;
    Object.assign(estado, { running: false, ...fin });
    clearTimeout(plazo);
    lista.resolve();
    proceso.kill();
    if (estado.ok) alEntrar();
  };
  const plazo = setTimeout(() => acabar({ error: CADUCADA }), PLAZO_MS).unref();
  const leer = (trozo) => {
    dicho = `${dicho}${trozo}`.slice(-MAX_DICHO);
    const { url, code } = codigoDe(dicho);
    estado.url ??= url;
    estado.code ??= code;
    if (estado.code) lista.resolve();
  };
  proceso.stdin.on('error', () => {});
  proceso.stdout.on('data', leer);
  proceso.stderr.on('data', leer);
  proceso.on('error', (error) => acabar({ error: motivoDe(error) }));
  proceso.on('exit', (codigo) => acabar(codigo === 0 ? { ok: true } : { error: motivoDeSalida(dicho, codigo) }));
  return { comoVa: () => ({ ...estado }), conCodigo: lista.promise, acabar };
};
