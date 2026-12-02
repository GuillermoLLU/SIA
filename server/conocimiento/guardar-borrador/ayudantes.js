import fs from 'node:fs';
import path from 'node:path';

const quitar = (ruta) => fs.rmSync(ruta, { recursive: true, force: true });

const escribirFicheros = (carpeta, ficheros) => {
  for (const fichero of ficheros) {
    const destino = path.join(carpeta, ...fichero.path.split('/'));
    fs.mkdirSync(path.dirname(destino), { recursive: true });
    fs.writeFileSync(destino, fichero.content);
  }
};

const apartar = (actual, anterior) => {
  if (!fs.existsSync(actual)) return;
  quitar(anterior);
  fs.renameSync(actual, anterior);
};

const ponerEnSuSitio = (nuevo, actual, anterior) => {
  try {
    fs.renameSync(nuevo, actual);
  } catch (error) {
    if (fs.existsSync(anterior)) fs.renameSync(anterior, actual);
    throw error;
  }
};

export const escribirBorrador = (carpeta, id, ficheros) => {
  const actual = path.join(carpeta, id);
  const nuevo = path.join(carpeta, `.${id}`);
  const anterior = path.join(carpeta, `.${id}.anterior`);
  quitar(nuevo);
  try {
    escribirFicheros(nuevo, ficheros);
    apartar(actual, anterior);
    ponerEnSuSitio(nuevo, actual, anterior);
  } finally {
    quitar(nuevo);
  }
  quitar(anterior);
};
