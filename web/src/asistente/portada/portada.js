import './portada.css';
import { alEscribir, alTeclear, apagar, esconder, esperar, irse, volver } from './ayudantes-portada.js';
import { piezas } from './ayudantes.js';

export const crearPortada = ({ panel, nombre, dialogos, alPreguntar }) => {
  const e = piezas({ panel, nombre, dialogos, alPreguntar });
  e.caja.addEventListener('input', () => alEscribir(e));
  e.caja.addEventListener('keydown', (evento) => alTeclear(e, evento));
  return {
    enfocar: () => e.caja.focus(),
    apagar: (motivo) => apagar(e, motivo),
    esperar: () => esperar(e),
    volver: () => volver(e),
    irse: () => irse(e),
    esconder: () => esconder(e),
  };
};
