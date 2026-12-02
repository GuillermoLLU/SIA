import './caja-de-escribir.css';
import { adjuntar, ajustar, alEscribir, alMandar, alParar, alQuitar, alTeclear, apagar, ocupar, poner } from './ayudantes-caja.js';
import { piezas } from './ayudantes.js';
import { CONTESTA, ESCRIBE } from './constantes.js';

export const crearCajaDeEscribir = ({ casa, alEnviar, alDetener, alAdjuntar }) => {
  const e = piezas({ casa, alEnviar, alDetener });
  e.forma.addEventListener('submit', (evento) => alMandar(e, evento));
  e.fichas.addEventListener('click', (evento) => alQuitar(e, evento));
  e.caja.addEventListener('keydown', (evento) => alTeclear(e, evento));
  e.caja.addEventListener('input', () => alEscribir(e));
  e.caja.addEventListener('focus', () => ajustar(e));
  e.clip.addEventListener('click', alAdjuntar);
  e.detener.addEventListener('click', () => alParar(e));
  ajustar(e);
  return {
    adjuntar: (adjunto) => adjuntar(e, adjunto),
    borrador: () => ({ texto: e.caja.value, adjuntos: e.adjuntos }),
    reponer: (borrador) => poner(e, borrador),
    ocupar: (ocupada) => ocupar(e, ocupada),
    preguntar: (pregunta) => {
      if (!e.apagada) e.caja.placeholder = pregunta ? CONTESTA : ESCRIBE;
    },
    apagar: (motivo) => apagar(e, motivo),
    enfocar: () => e.caja.focus(),
  };
};
