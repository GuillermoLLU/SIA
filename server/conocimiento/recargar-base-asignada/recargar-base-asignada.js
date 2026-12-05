import { cargarAsignada } from '../compartido/cargar-asignada.js';
import { conSesion } from '../compartido/con-sesion.js';

export const crearRecargarBaseAsignada = (platform, autenticacion, baseAsignada) => conSesion(autenticacion, (sesion) => cargarAsignada(platform, baseAsignada, sesion.accessToken));
