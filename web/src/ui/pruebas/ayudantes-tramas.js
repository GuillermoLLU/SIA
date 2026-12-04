import { CABECERA } from './constantes-copilot.js';

export const trama = (mensaje) => {
  const cuerpo = JSON.stringify({ jsonrpc: '2.0', ...mensaje });
  return `Content-Length: ${Buffer.byteLength(cuerpo)}\r\n\r\n${cuerpo}`;
};

const siguiente = (leido) => {
  const cabecera = leido.toString('latin1').match(CABECERA);
  if (!cabecera) return null;
  const fin = cabecera[0].length + Number(cabecera[1]);
  return leido.length < fin ? null : { mensaje: JSON.parse(leido.subarray(cabecera[0].length, fin)), resto: leido.subarray(fin) };
};

export const crearLector = (alLlegar) => {
  let leido = Buffer.alloc(0);
  return (trozo) => {
    leido = Buffer.concat([leido, trozo]);
    for (let llega = siguiente(leido); llega; llega = siguiente(leido)) {
      leido = llega.resto;
      alLlegar(llega.mensaje);
    }
  };
};
