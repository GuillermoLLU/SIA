import { alAutorizar, atenderLineas, atenderTramas, decirCodigo } from './ayudantes-copilot.js';

const [modo] = process.argv.slice(2);

process.stdin.on('end', () => process.exit());
process.stdin.resume();
if (modo === '--headless') process.stdin.on('data', atenderTramas);
if (modo === '--acp') process.stdin.on('data', atenderLineas);
if (modo === 'login') {
  decirCodigo();
  alAutorizar(() => process.exit(0));
}
