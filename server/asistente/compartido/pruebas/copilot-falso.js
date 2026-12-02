import { alQuedarListo, atenderLineas, atenderTramas, decirCodigo } from './ayudantes-copilot.js';

const [modo] = process.argv.slice(2);

process.stdin.on('end', () => process.exit());
process.stdin.resume();

if (modo === '--headless') process.stdin.on('data', atenderTramas);
if (modo === '--acp') process.stdin.on('data', atenderLineas);
if (modo === 'login') {
  decirCodigo();
  alQuedarListo(() => process.exit(0));
}
