import { apuntarLanzado, atender } from './ayudantes-copilot.js';
import { crearLector } from './ayudantes-tramas.js';

const [modo] = process.argv.slice(2);

if (modo === '--headless') apuntarLanzado();
process.stdin.on('data', crearLector(atender));
process.stdin.on('end', () => process.exit());
