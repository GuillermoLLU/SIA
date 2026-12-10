import { playEnter } from '../../ui/enter.js';
import { aDondeVolver, tituloDe } from './ayudantes.js';
import { ICONOS } from './constantes.js';

export const crearVistas = ({ vistas, dock, barra, paneles, alEnsenar }) => {
  const estado = { actual: null, volverA: null };
  const botonDeVolver = () => ({ icono: ICONOS[estado.volverA] || '', titulo: `Volver a ${tituloDe(estado.volverA)}`, ir: () => ir(estado.volverA) });
  const ensenar = (vista) => {
    estado.volverA = aDondeVolver(estado.volverA, estado.actual, vista);
    estado.actual = vista;
    document.body.classList.toggle('in-chat', vista === 'chat');
    for (const [clave, elemento] of Object.entries(vistas)) elemento.hidden = clave !== vista;
    for (const [clave, boton] of Object.entries(dock)) boton.classList.toggle('active', vista === clave);
    barra.ensenar(vista, tituloDe(vista), vista === 'chat' && estado.volverA ? botonDeVolver() : null);
    alEnsenar[vista]?.();
    paneles[vista]?.show();
  };
  const ir = (vista) => {
    ensenar(vista);
    if (vistas[vista]) playEnter(vistas[vista]);
  };
  return { ensenar, ir, actual: () => estado.actual };
};
