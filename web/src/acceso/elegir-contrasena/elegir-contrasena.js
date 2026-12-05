import './elegir-contrasena.css';
import { createApi } from '../../ui/api.js';
import { sesionGuardada } from '../compartido/sesion-guardada.js';
import { abrirEleccion } from './ayudantes-eleccion.js';

export const elegirContrasena = async ({ usuario, apiBase, logoHtml, corpHtml, pintarTema }) => {
  if (!usuario.must_change_password) return usuario;
  pintarTema();
  await abrirEleccion({ api: createApi(apiBase, sesionGuardada.cabeceras), logoHtml, corpHtml });
  return { ...usuario, must_change_password: false };
};
