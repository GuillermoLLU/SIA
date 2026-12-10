import fs from 'node:fs';
import path from 'node:path';
import { abrirSia } from './ayudantes-e2e.js';
import { ESPERA, RECIBIDO, RESPUESTAS } from './constantes-copilot.js';

const ponerCopilot = (carpeta) => {
  fs.mkdirSync(carpeta);
  fs.writeFileSync(path.join(carpeta, 'copilot'), `#!${process.execPath}\nimport(${JSON.stringify(new URL('./copilot-falso.js', import.meta.url).href)});\n`, { mode: 0o755 });
};

const lineas = (fichero) => (fs.existsSync(fichero) ? fs.readFileSync(fichero, 'utf8').trim().split('\n').map((linea) => JSON.parse(linea)) : []);

export const abrirConCopilot = async (t, { respuestas = {}, entorno = () => ({}), ...opciones }) => {
  const sitio = {};
  const responder = (resultados) => fs.writeFileSync(path.join(sitio.casa, RESPUESTAS), JSON.stringify(resultados));
  const conCopilot = (casa) => {
    sitio.casa = casa;
    ponerCopilot(path.join(casa, 'bin'));
    responder(respuestas);
    return { PATH: `${path.join(casa, 'bin')}${path.delimiter}${process.env.PATH}`, ...entorno(casa) };
  };
  const { pagina, errores } = await abrirSia(t, { ...opciones, entorno: conCopilot });
  const recibido = () => lineas(path.join(sitio.casa, RECIBIDO));
  return {
    pagina,
    errores,
    recibido,
    responder,
    lanzados: () => recibido().filter(({ method }) => method === 'lanzado').map(({ pid }) => pid),
    dichos: () => recibido().filter(({ method }) => method === 'session.send').map(({ params }) => params.displayPrompt ?? params.prompt),
    hasta: (comprobar) => t.waitFor(comprobar, ESPERA),
  };
};
