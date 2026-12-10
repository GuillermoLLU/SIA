import './ver-escalados.css';
import { pestanaDeEscalados } from './ayudantes-pestana.js';
import { avisoDeQueNoCompara } from './ayudantes-vista.js';

export const crearPestanaEscalados = (t) => (A) => (t.m.CMP() ? t.m.alone((A1) => pestanaDeEscalados(t, A1, avisoDeQueNoCompara(t))) : pestanaDeEscalados(t, A, ''));
