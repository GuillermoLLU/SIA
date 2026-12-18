import fs from 'node:fs';
import path from 'node:path';

export const conFoto = (foto) => (casa) => {
  const carpeta = path.join(casa, 'workspace', 'issues');
  fs.mkdirSync(carpeta, { recursive: true });
  fs.writeFileSync(path.join(carpeta, 'foto.json'), JSON.stringify(foto));
  return {};
};

export const abrirEscalar = async (pagina) => {
  await pagina.click('[data-id="INC1"]');
  await pagina.click('[data-act="escalate"]');
};

export const esperarCoincidencias = (pagina) => pagina.waitForSelector('[data-act-form="escalate"]:not(.searching):not(.arriving)', { timeout: 15_000 });

export const contarEnvios = (pagina) => {
  const cuerpos = [];
  pagina.on('request', (peticion) => { if (peticion.method() === 'POST' && peticion.url().endsWith('/issues/INC1/escalate')) cuerpos.push(peticion.postDataJSON()); });
  return cuerpos;
};

export const peticionesQueCambian = (pagina) => {
  const rutas = [];
  pagina.on('request', (peticion) => { if (!['GET', 'PUT'].includes(peticion.method())) rutas.push(`${peticion.method()} ${new URL(peticion.url()).pathname}`); });
  return rutas;
};
