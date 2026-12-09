import { servir } from '../../../shared/pruebas/ayudantes.js';
import { rutaComprobarVersion } from '../rutas.js';

export const baseCon = (single) => ({ from: () => ({ select: () => ({ eq: () => ({ single }) }) }) });

export const servirVersion = (t, db) => servir(t, (req, res) => rutaComprobarVersion('1.0.0')(req, res, db));
