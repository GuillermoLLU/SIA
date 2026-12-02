import { responderLineas, responderTramas } from './ayudantes-copilot.js';
import { CODIGO_FALSO } from './constantes.js';

const [modo] = process.argv.slice(2);

process.stdin.on('end', () => process.exit());
process.stdin.resume();
if (modo === '--headless') process.stdin.on('data', responderTramas);
if (modo === '--acp') process.stdin.on('data', responderLineas);
if (modo === 'login') process.stdout.write(CODIGO_FALSO);
