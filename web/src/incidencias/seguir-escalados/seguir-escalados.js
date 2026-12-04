import '../compartido/columna.css';
import '../compartido/fila.css';
import '../compartido/pie-de-tarjeta.css';
import './seguir-escalados.css';
import { alPulsarPestana, alPulsarReasignar, alPulsarTraspasar } from './ayudantes-escalados.js';
import { tarjetaDeLasMiasHtml } from './ayudantes-vista.js';

export const crearSeguimientoDeEscalados = (raiz, { refrescar, avisarDelFallo, alElegir, alTraspasar, alReasignar }) => {
  const c = { refrescar, avisarDelFallo, alElegir, alTraspasar, alReasignar, tarjeta: tarjetaDeLasMiasHtml };
  const parada = new AbortController();
  raiz.addEventListener('click', (evento) => alPulsarPestana(c, evento), { signal: parada.signal });
  raiz.addEventListener('click', (evento) => alPulsarTraspasar(c, evento), { signal: parada.signal });
  raiz.addEventListener('click', (evento) => alPulsarReasignar(c, evento), { signal: parada.signal });
  return { tarjetaHtml: (datos) => c.tarjeta(datos, c.refrescar), soltar: () => parada.abort() };
};
