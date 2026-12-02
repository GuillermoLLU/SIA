import { CORTES, LARGO, SOLAPE } from './constantes.js';

const finDelTrozo = (texto, desde) => {
  const limite = desde + LARGO;
  if (limite >= texto.length) return texto.length;
  const ventana = texto.slice(desde, limite);
  const corte = Math.max(...CORTES.map((separador) => ventana.lastIndexOf(separador)));
  return corte > LARGO * 0.5 ? desde + corte + 1 : limite;
};

export const trozosDesde = (texto, desde) => {
  const hasta = finDelTrozo(texto, desde);
  const trozo = texto.slice(desde, hasta).trim();
  return hasta < texto.length ? [trozo, ...trozosDesde(texto, hasta - SOLAPE)] : [trozo];
};
