import fs from 'node:fs';
import path from 'node:path';

export const escribirBorrador = (carpeta, id, ficheros) => {
  const nuevo = path.join(carpeta, `.${id}`);
  fs.rmSync(nuevo, { recursive: true, force: true });
  try {
    for (const fichero of ficheros) {
      const destino = path.join(nuevo, ...fichero.path.split('/'));
      fs.mkdirSync(path.dirname(destino), { recursive: true });
      fs.writeFileSync(destino, fichero.content);
    }
    fs.rmSync(path.join(carpeta, id), { recursive: true, force: true });
    fs.renameSync(nuevo, path.join(carpeta, id));
  } finally {
    fs.rmSync(nuevo, { recursive: true, force: true });
  }
};
