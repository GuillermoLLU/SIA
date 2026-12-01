import { montarCerrarSesion } from '../cerrar-sesion.js';
import { conDom } from '../../compartido/pruebas/ayudantes-dom.js';
import { redFalsa } from '../../compartido/pruebas/ayudantes-red.js';
import { API_BASE } from './constantes.js';

export const montar = (t, { rutas, guardar = () => {} }) => {
  const ventana = conDom(t, '<div class="app"><div id="settings-session"><button id="logout-btn">Cerrar sesión</button></div></div>');
  guardar(ventana);
  const recargas = [];
  t.mock.method(ventana.location, 'reload', () => recargas.push('recarga'));
  const llamadas = redFalsa(t, rutas);
  const boton = document.getElementById('logout-btn');
  montarCerrarSesion({ apiBase: API_BASE, boton });
  return { ventana, llamadas, recargas, boton };
};
