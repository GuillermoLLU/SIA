import { ESPERA_MS, MAX_RESPUESTA, SIN_RESPUESTA } from './constantes.js';

export const recogerRespuesta = (proceso) => new Promise((responder, fallar) => {
  let respuesta = '';
  const plazo = setTimeout(() => proceso.kill(), ESPERA_MS);
  const acabar = (codigo) => {
    clearTimeout(plazo);
    return codigo === 0 ? responder(respuesta.trim()) : fallar(new Error(SIN_RESPUESTA));
  };
  proceso.stdout.on('data', (trozo) => { respuesta = (respuesta + trozo).slice(0, MAX_RESPUESTA); });
  proceso.stdin.on('error', () => acabar(null));
  proceso.on('error', () => acabar(null));
  proceso.on('close', acabar);
});
