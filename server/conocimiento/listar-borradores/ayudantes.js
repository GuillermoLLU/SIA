import fs from 'node:fs';

export const borradores = (carpeta) => (fs.existsSync(carpeta) ? fs.readdirSync(carpeta, { withFileTypes: true }).filter((entrada) => entrada.isDirectory()).map((entrada) => entrada.name) : []);
