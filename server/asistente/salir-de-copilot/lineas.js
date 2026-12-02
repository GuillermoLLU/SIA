import { mensajesDe } from './ayudantes-lineas.js';

export const linea = (mensaje) => `${JSON.stringify({ jsonrpc: '2.0', ...mensaje })}\n`;

export const crearLector = (alLlegar) => {
  let resto = '';
  return (trozo) => {
    const lineas = `${resto}${trozo}`.split('\n');
    resto = lineas.pop();
    mensajesDe(lineas).forEach(alLlegar);
  };
};
