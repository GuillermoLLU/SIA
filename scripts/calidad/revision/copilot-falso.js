import { enLinea, enTrama, entrar, leerLineas, leerTramas } from './ayudantes-copilot.js';
import { CODIGO_FALSO, ESPERA_DE_LA_ENTRADA_MS } from './constantes.js';

const [modo] = process.argv.slice(2);

process.stdin.on('end', () => process.exit());
process.stdin.resume();
if (modo === '--headless') process.stdin.on('data', leerTramas({ mandar: enTrama, vueltas: 0, sesion: null }));
if (modo === '--acp') process.stdin.on('data', leerLineas({ mandar: enLinea, vueltas: 0, sesion: null }));
if (modo === 'login') {
  process.stdout.write(CODIGO_FALSO);
  setTimeout(() => { entrar(); process.exit(0); }, ESPERA_DE_LA_ENTRADA_MS);
}
