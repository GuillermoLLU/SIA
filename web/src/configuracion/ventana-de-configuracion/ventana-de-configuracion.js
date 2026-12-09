import './ventana-de-configuracion.css';
import { cabeceraDe, versionDe } from './ayudantes.js';
import { pintarLaCabecera } from './ayudantes-cabecera.js';
import { piezasDeLaVentana } from './ayudantes-piezas.js';

export const montarLaVentanaDeConfiguracion = ({ api }) => {
  const p = piezasDeLaVentana(), alAbrir = [], alEntrar = [];
  const estado = { seccion: null, lateral: false, volverDeLaCompleta: null, padre: null };
  const cajaDe = (nombre) => p.cajas.find((c) => c.dataset.pane === nombre);
  const repintar = () => pintarLaCabecera(p, cabeceraDe({ seccion: estado.seccion, nombre: estado.seccion ? cajaDe(estado.seccion).textContent : '', lateral: estado.lateral, completa: estado.volverDeLaCompleta ? { padre: estado.padre } : null }));
  const setFull = (on, volver = null, padre = null) => {
    p.cuerpo.classList.toggle('full', !!on);
    Object.assign(estado, { volverDeLaCompleta: on ? volver : null, padre });
    repintar();
  };
  const ensenarSeccion = (nombre) => {
    estado.seccion = nombre;
    setFull(false);
    p.inicio.hidden = !!nombre;
    for (const s of p.secciones) s.hidden = s.dataset.pane !== nombre;
    repintar();
    if (nombre) for (const fn of alEntrar) fn(nombre);
  };
  const showSide = (on) => {
    estado.lateral = !!on;
    p.cuerpo.classList.toggle('side-open', estado.lateral);
    repintar();
  };
  const volver = () => (estado.lateral ? showSide(false) : estado.volverDeLaCompleta ? estado.volverDeLaCompleta() : ensenarSeccion(null));
  const open = async (seccion = null) => {
    showSide(false);
    ensenarSeccion(seccion);
    p.ventana.hidden = false;
    for (const fn of alAbrir) fn();
    p.version.textContent = await api('/config').then(versionDe, () => versionDe({}));
  };
  const close = () => { p.ventana.hidden = true; };
  for (const c of p.cajas) c.addEventListener('click', () => ensenarSeccion(c.dataset.pane));
  p.flecha.addEventListener('click', volver);
  p.boton.addEventListener('click', () => open());
  p.cerrar.addEventListener('click', close);
  p.ventana.addEventListener('mousedown', (e) => { if (e.target === p.ventana && e.detail < 2) close(); });
  return {
    onOpen: (fn) => alAbrir.push(fn), onPane: (fn) => alEntrar.push(fn), setFull, open, close, showSide,
    showBox: (seccion, on) => {
      cajaDe(seccion).hidden = !on;
      if (!on && !p.secciones.find((s) => s.dataset.pane === seccion).hidden) ensenarSeccion(null);
    },
  };
};
