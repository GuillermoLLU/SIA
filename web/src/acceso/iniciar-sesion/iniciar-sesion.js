import './iniciar-sesion.css';
import { createApi } from '../../ui/api.js';
import { sesionGuardada } from '../compartido/sesion-guardada.js';
import { usuarioGuardado } from './ayudantes.js';
import { abrirEntrada } from './ayudantes-entrada.js';

export const iniciarSesion = async ({ apiBase, logoHtml, corpHtml, dev, pintarTema }) => {
  const api = createApi(apiBase, sesionGuardada.cabeceras);
  const usuario = await usuarioGuardado(api);
  if (usuario) return usuario;
  pintarTema();
  return abrirEntrada({ api, logoHtml, corpHtml, dev });
};
