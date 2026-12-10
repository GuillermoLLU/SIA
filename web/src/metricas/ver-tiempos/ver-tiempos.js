import '../compartido/selectores.css';
import './ver-tiempos.css';
import { tarjetaDelDesglose } from './ayudantes-desglose.js';
import { tarjetaDeFases } from './ayudantes-fases.js';
import { tarjetaDeProblemas } from './ayudantes-problemas.js';
import { prepararLaSabana } from './ayudantes-columnas.js';
import { ABIERTAS, RESUELTAS } from './constantes-modos.js';

export const crearPestanaTiempos = (t) => (filas) => {
  const modo = t.ui.timesNow ? ABIERTAS : RESUELTAS;
  prepararLaSabana(t, filas, modo);
  return t.grid(t.ask('tiempos'), tarjetaDeFases(t, filas, modo), tarjetaDelDesglose(t, filas, modo), tarjetaDeProblemas(t, filas, modo));
};
