import { esFeatureMigrada, featureDe } from './ayudantes.js';

export const carpetasAfectadas = (ficheros, cwd) => {
  const features = ficheros.map(featureDe).filter((feature) => feature && esFeatureMigrada(feature, cwd));
  return [...new Set(features.map(({ carpeta }) => carpeta))].sort();
};
