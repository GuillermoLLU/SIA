import '../compartido/barra.css';
import './ver-turnos.css';
import { sisuFrenteASga } from './ayudantes-comparacion.js';
import { comparandoSistemas, soloSisu } from './ayudantes-modo.js';
import { turnosDe24Horas } from './ayudantes-24-horas.js';
import { turnosDeSisu } from './ayudantes-vista-sisu.js';

export const crearPestanaTurnos = (t) => (A) => (comparandoSistemas(t) ? sisuFrenteASga(t, A) : soloSisu(t.m) ? turnosDeSisu(t, A) : turnosDe24Horas(t, A));
