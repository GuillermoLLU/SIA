import './sin-sesion.css';
import { alPulsar } from './ayudantes-acciones.js';
import { tarjetaHtml } from './ayudantes-vista.js';

export const crearSinSesion = ({ alEntrar, alComprobar, alReenviar }) => ({
  html: tarjetaHtml,
  alPulsar: (objetivo, fila) => alPulsar({ alEntrar, alComprobar, alReenviar }, objetivo, fila),
});
