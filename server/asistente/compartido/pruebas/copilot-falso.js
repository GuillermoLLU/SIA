import { alQuedarListo, apuntarEntrada, apuntarSuelta, atenderLineas, atenderTramas, decirCodigo } from './ayudantes-copilot.js';

const [modo] = process.argv.slice(2);

if (modo === '--headless') process.stdin.on('data', atenderTramas);
if (modo === '--acp') process.stdin.on('data', atenderLineas);
if (modo === 'login') {
  apuntarEntrada();
  process.stdin.on('end', apuntarSuelta);
  decirCodigo();
  alQuedarListo(() => process.exit(0));
}

process.stdin.on('end', () => process.exit());
process.stdin.resume();
