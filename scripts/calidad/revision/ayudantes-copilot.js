import { CUERPO_DE_TRAMA } from './constantes.js';

const respuestaA = ({ id, method }) => JSON.stringify({ jsonrpc: '2.0', id, result: method === 'auth.getStatus' ? { isAuthenticated: false } : {} });

export const responderTramas = (trozo) => {
  for (const [, cuerpo] of trozo.toString().matchAll(CUERPO_DE_TRAMA)) {
    const respuesta = respuestaA(JSON.parse(cuerpo));
    process.stdout.write(`Content-Length: ${Buffer.byteLength(respuesta)}\r\n\r\n${respuesta}`);
  }
};

export const responderLineas = (trozo) => {
  for (const linea of trozo.toString().trim().split('\n')) process.stdout.write(`${respuestaA(JSON.parse(linea))}\n`);
};
