export const aplicar = (fuente, { busca, cambia }) => {
  const veces = fuente.split(busca).length - 1;
  if (veces !== 1) throw new Error(`«${busca}» sale ${veces} veces: un mutante cambia algo que sale una sola vez.`);
  return fuente.replace(busca, () => cambia);
};

export const resumen = (carpeta, vivos, total) => [
  `${carpeta}: ${total - vivos.length} de ${total} mutantes cazados`,
  ...vivos.map(({ fichero, busca, cambia }) => `  vivo: ${fichero}: ${busca} → ${cambia}`),
];
