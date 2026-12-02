import { ejecutarOrden } from '../compartido/orden.js';
import { argumentosCobertura } from './argumentos.js';

process.exitCode = await ejecutarOrden(process.argv, process.cwd(), argumentosCobertura);
