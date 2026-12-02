import { A_LA_VISTA, CERCA_PX, SUBIDA_PX } from './constantes.js';

const alSubir = ({ escondida, subido }, paso) => ({ escondida: escondida || subido - paso > SUBIDA_PX, subido: subido - paso });

export const siguiente = (estado, { paso, alFinal }) => {
  if (alFinal) return A_LA_VISTA;
  if (paso < 0) return alSubir(estado, paso);
  return paso > 0 ? { ...estado, subido: 0 } : estado;
};

export const cercaDeLaCaja = ({ y, abajo, alto }) => y >= abajo - alto - CERCA_PX;
