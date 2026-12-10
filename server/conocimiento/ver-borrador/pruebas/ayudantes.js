import fs from 'node:fs';

export const sistemaQueDesordena = (t) => {
  const leer = fs.readdirSync.bind(fs);
  t.mock.method(fs, 'readdirSync', (...argumentos) => leer(...argumentos).reverse());
};
