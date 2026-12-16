import fs from 'node:fs/promises';

export const leerFoto = async (fichero) => {
  try {
    return JSON.parse(await fs.readFile(fichero, 'utf8'));
  } catch (error) {
    if (error.code === 'ENOENT') return null;
    throw error;
  }
};
