import { CABECERA, FIN_DE_CABECERA } from './constantes.js';

const mensajeDe = (cuerpo) => {
  try {
    return JSON.parse(cuerpo);
  } catch {
    return null;
  }
};

const siguienteTrama = (leido) => {
  const fin = leido.indexOf(FIN_DE_CABECERA);
  if (fin < 0) return null;
  const desde = fin + FIN_DE_CABECERA.length;
  const cabecera = leido.subarray(0, fin).toString().match(CABECERA);
  if (!cabecera) return { mensaje: null, resto: leido.subarray(desde) };
  const hasta = desde + Number(cabecera[1]);
  return leido.length < hasta ? null : { mensaje: mensajeDe(leido.subarray(desde, hasta)), resto: leido.subarray(hasta) };
};

export const tramasDe = (leido) => {
  const primera = siguienteTrama(leido);
  if (!primera) return { mensajes: [], resto: leido };
  const { mensajes, resto } = tramasDe(primera.resto);
  return { mensajes: [primera.mensaje, ...mensajes].filter(Boolean), resto };
};
