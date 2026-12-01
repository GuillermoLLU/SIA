import { ejecutarOrden } from '../compartido/orden.js';
import { argumentosCobertura } from './argumentos.js';

process.exitCode = ejecutarOrden(process.argv, process.cwd(), argumentosCobertura);
