import { contextoDe, sinSesion } from './ayudantes.js';
import { CABECERA_SESION, CONTRASENA_PENDIENTE, SIN_SESION } from './constantes.js';

export const sesionExigida = async (autenticacion, req, partes) => {
  if (sinSesion(partes, req.method)) return { who: null };
  const token = req.headers[CABECERA_SESION];
  const { contexto, caida } = await contextoDe(autenticacion, token);
  if (caida) return { respuesta: { status: 503, body: { error: caida.message } } };
  if (!contexto) return SIN_SESION;
  if (contexto.user.must_change_password) return CONTRASENA_PENDIENTE;
  return { who: { ...contexto, token } };
};
