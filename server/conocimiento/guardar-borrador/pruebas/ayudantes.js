import fs from 'node:fs';
import path from 'node:path';

export const enDisco = (carpeta) => (fs.existsSync(carpeta) ? fs.readdirSync(carpeta, { recursive: true })
  .filter((ruta) => fs.statSync(path.join(carpeta, ruta)).isFile())
  .sort()
  .map((ruta) => ({ path: ruta.split(path.sep).join('/'), content: fs.readFileSync(path.join(carpeta, ruta), 'utf8') })) : null);

export const discoQueNoRenombra = (t, nombre) => {
  const renombrar = fs.renameSync.bind(fs);
  t.mock.method(fs, 'renameSync', (origen, destino) => {
    if (path.basename(origen) === nombre) throw new Error('EPERM: no se puede renombrar');
    renombrar(origen, destino);
  });
};

export const discoQueSeLlena = (t) => {
  const escribir = fs.writeFileSync.bind(fs);
  let escritos = 0;
  t.mock.method(fs, 'writeFileSync', (...argumentos) => {
    escritos += 1;
    if (escritos > 1) throw new Error('ENOSPC: no queda espacio');
    escribir(...argumentos);
  });
};
