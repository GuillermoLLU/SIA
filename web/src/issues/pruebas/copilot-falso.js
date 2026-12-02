import { apuntarLanzado, leer } from './ayudantes-copilot.js';

apuntarLanzado();
process.stdin.on('data', leer);
process.stdin.on('end', () => process.exit());
