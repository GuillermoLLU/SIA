import { tramasDe } from './ayudantes-tramas.js';

export const trama = (mensaje) => {
  const cuerpo = Buffer.from(JSON.stringify({ jsonrpc: '2.0', ...mensaje }));
  return Buffer.concat([Buffer.from(`Content-Length: ${cuerpo.length}\r\n\r\n`), cuerpo]);
};

export const crearLector = (alLlegar) => {
  let leido = Buffer.alloc(0);
  return (trozo) => {
    const { mensajes, resto } = tramasDe(Buffer.concat([leido, trozo]));
    leido = resto;
    mensajes.forEach(alLlegar);
  };
};
