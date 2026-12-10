import '../compartido/markdown.css';
import './contestar-a-copilot.css';
import { alPulsar } from './ayudantes-acciones.js';
import { tarjetaHtml } from './ayudantes-vista.js';

export const crearContestar = ({ pedidos, alElegir, alDecidir, alDescartar, alContestar }) => ({
  html: tarjetaHtml,
  alPulsar: (objetivo, fila) => alPulsar({ pedidos, alElegir, alDecidir, alDescartar, alContestar }, objetivo, fila),
});
