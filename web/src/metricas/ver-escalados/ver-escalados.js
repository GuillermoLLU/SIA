import './ver-escalados.css';
import { avisoDeQueNoCompara, pintarEscalados } from './ayudantes-vista.js';

export const crearPestanaEscalados = (t) => (A) => (t.m.CMP() ? t.m.alone((A1) => pintarEscalados(t, A1, avisoDeQueNoCompara(t))) : pintarEscalados(t, A, ''));
