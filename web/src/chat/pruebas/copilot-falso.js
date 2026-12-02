import { apuntarLanzado, atender } from './ayudantes-copilot.js';
import { crearLector } from './ayudantes-tramas.js';

apuntarLanzado();
process.stdin.on('data', crearLector(atender));
process.stdin.on('end', () => process.exit());
