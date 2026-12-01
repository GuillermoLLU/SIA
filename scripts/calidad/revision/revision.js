import { revisarDesdeConsola } from './abrir.js';

process.exitCode = await revisarDesdeConsola(process.argv);
