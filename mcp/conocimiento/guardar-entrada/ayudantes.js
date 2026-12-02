import { CORTES, LARGO, MAX_SIN_PAREJA, SOLAPE } from './constantes.js';

const sinPartir = (texto, i) => (texto.codePointAt(i - 1) > MAX_SIN_PAREJA ? i - 1 : i);

const finDelTrozo = (texto, desde) => {
  const limite = desde + LARGO;
  if (limite >= texto.length) return texto.length;
  const ventana = texto.slice(desde, limite);
  const corte = Math.max(...CORTES.map((separador) => ventana.lastIndexOf(separador)));
  return corte > LARGO * 0.5 ? desde + corte + 1 : sinPartir(texto, limite);
};

export const trozosDesde = (texto, desde) => {
  const hasta = finDelTrozo(texto, desde);
  const trozo = texto.slice(desde, hasta).trim();
  return hasta < texto.length ? [trozo, ...trozosDesde(texto, sinPartir(texto, hasta - SOLAPE))] : [trozo];
};
