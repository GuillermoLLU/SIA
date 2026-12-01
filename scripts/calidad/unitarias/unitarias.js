import { ejecutarOrden } from '../compartido/orden.js';
import { argumentosUnitarias } from './argumentos.js';

process.exitCode = ejecutarOrden(process.argv, process.cwd(), argumentosUnitarias);
