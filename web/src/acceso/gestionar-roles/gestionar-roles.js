import './gestionar-roles.css';
import { cerrarPanel } from './ayudantes-panel.js';
import { alElegirRegla, alPulsar, pintar } from './ayudantes-lista.js';

export const montarGestionRoles = (host, { api, toast, state, reload }) => {
  const p = { host, api, toast, state, reload, confirmar: null, regla: null };
  p.cerrar = () => cerrarPanel(host.querySelector('.pp-drawer:not(.out)'));
  p.abrir = () => {
    p.confirmar = null;
    pintar(p);
  };
  host.addEventListener('click', (evento) => alPulsar(p, evento));
  host.addEventListener('input', (evento) => alElegirRegla(p, evento));
  return { open: p.abrir, paint: () => pintar(p), close: p.cerrar };
};
