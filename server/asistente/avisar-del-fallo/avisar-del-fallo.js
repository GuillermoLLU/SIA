import { hablaDeSesion } from './ayudantes.js';
import { avisarDeLaSesion, avisarDelMotivo } from './fallos.js';

export const crearAvisarDelFallo = (verCuenta) => (chat, texto) => (hablaDeSesion(texto) ? avisarDeLaSesion : avisarDelMotivo)(verCuenta, chat, texto);
