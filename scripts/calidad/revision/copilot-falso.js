import { enLinea, enTrama, entrar, leerLineas, leerTramas } from './ayudantes-copilot.js';
import { propuestaDe } from './ayudantes-guion.js';
import { CODIGO_FALSO, ESPERA_DE_LA_ENTRADA_MS } from './constantes.js';

const [modo] = process.argv.slice(2);
const salir = () => process.exit();
let leido = '';

process.stdin.on('data', (trozo) => { leido += trozo; });
process.stdin.on('end', () => (modo === '-s' ? process.stdout.write(propuestaDe(leido), salir) : salir()));
process.stdin.resume();
if (modo === '--headless') process.stdin.on('data', leerTramas({ mandar: enTrama, vueltas: 0, sesion: null }));
if (modo === '--acp') process.stdin.on('data', leerLineas({ mandar: enLinea, vueltas: 0, sesion: null }));
if (modo === 'login') {
  process.stdout.write(CODIGO_FALSO);
  setTimeout(() => { entrar(); process.exit(0); }, ESPERA_DE_LA_ENTRADA_MS);
}
