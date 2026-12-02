import { ejecutarOrden } from '../compartido/orden.js';
import { argumentosUnitarias } from './argumentos.js';

process.exitCode = await ejecutarOrden(process.argv, process.cwd(), argumentosUnitarias);
