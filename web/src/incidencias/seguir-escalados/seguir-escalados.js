import '../compartido/tarjeta.css';
import '../compartido/codigo.css';
import '../compartido/columna.css';
import '../compartido/fila.css';
import '../compartido/linea.css';
import '../compartido/pie-de-tarjeta.css';
import '../compartido/vacio.css';
import './seguir-escalados.css';
import { alPulsarPestana, alPulsarReasignar, alPulsarTraspasar } from './ayudantes-escalados.js';
import { tarjetaDeLasMiasHtml } from './ayudantes-vista.js';

export const crearSeguimientoDeEscalados = (raiz, { refrescar, avisarDelFallo, alElegir, alTraspasar, alReasignar }) => {
  const c = { refrescar, avisarDelFallo, alElegir, alTraspasar, alReasignar, tarjeta: tarjetaDeLasMiasHtml };
  raiz.addEventListener('click', (evento) => alPulsarPestana(c, evento));
  raiz.addEventListener('click', (evento) => alPulsarTraspasar(c, evento));
  raiz.addEventListener('click', (evento) => alPulsarReasignar(c, evento));
  return { tarjetaHtml: (datos) => c.tarjeta(datos, c.refrescar) };
};
