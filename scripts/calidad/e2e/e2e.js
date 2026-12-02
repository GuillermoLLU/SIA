import { ejecutarOrden } from '../compartido/orden.js';
import { argumentosE2e } from './argumentos.js';

process.exitCode = await ejecutarOrden(process.argv, process.cwd(), argumentosE2e);
