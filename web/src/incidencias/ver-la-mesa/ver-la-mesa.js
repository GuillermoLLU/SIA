import './ver-la-mesa.css';
import { alTic, dejarPorUnaIssue, ensenarONoPoder, pintar, ponerseAlDia, volverAlPanel, volverConLoNuevo } from './ayudantes-mesa.js';
import { REFRESCO_MS } from './constantes.js';

export const crearMesa = (raiz, { api, piezas, ocupadas, alPintar, alVolverConLaIssue }) => {
  const m = { raiz, api, piezas, ocupadas, alPintar, alVolverConLaIssue, datos: null, ahora: new Date(), enLaMesa: false, conIssue: false };
  const reloj = setInterval(() => alTic(m), REFRESCO_MS);
  return {
    ensenar: () => ensenarONoPoder(m),
    pintar: () => pintar(m),
    ponerseAlDia: () => ponerseAlDia(m),
    volverAlPanel: () => volverAlPanel(m),
    volverConLoNuevo: (alTenerlo) => volverConLoNuevo(m, alTenerlo),
    dejarPorUnaIssue: () => dejarPorUnaIssue(m),
    enLaMesa: () => m.enLaMesa,
    datos: () => m.datos,
    soltar: () => clearInterval(reloj),
  };
};
