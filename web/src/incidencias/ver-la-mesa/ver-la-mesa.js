import '../compartido/tarjeta.css';
import '../compartido/vacio.css';
import '../compartido/vista.css';
import './ver-la-mesa.css';
import { alTic, dejarPorUnaIssue, ensenarONoPoder, pintar, ponerseAlDia, ponerseAlDiaOVolverALaIssue, volverAlPanel, volverConLoNuevo } from './ayudantes-mesa.js';
import { REFRESCO_MS } from './constantes.js';

export const crearMesa = (raiz, { api, piezas, ocupadas, alPintar, alVolverConLaIssue }) => {
  const m = { raiz, api, piezas, ocupadas, alPintar, alVolverConLaIssue, datos: null, ahora: new Date(), enLaMesa: false, conIssue: false };
  setInterval(() => alTic(m), REFRESCO_MS);
  return {
    ensenar: () => ensenarONoPoder(m),
    pintar: () => pintar(m),
    ponerseAlDia: () => ponerseAlDia(m),
    ponerseAlDiaOVolverALaIssue: (volver) => ponerseAlDiaOVolverALaIssue(m, volver),
    volverAlPanel: () => volverAlPanel(m),
    volverConLoNuevo: (alTenerlo) => volverConLoNuevo(m, alTenerlo),
    dejarPorUnaIssue: () => dejarPorUnaIssue(m),
    datos: () => m.datos,
  };
};
