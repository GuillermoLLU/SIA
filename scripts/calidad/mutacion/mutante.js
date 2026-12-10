// los saltos de línea del mutante, como los del fichero: en Windows, git puede dejarlo con CRLF
const conSaltosDe = (fuente, texto) => (fuente.includes('\r\n') ? texto.replace(/\r?\n/g, '\r\n') : texto);

export const aplicar = (fuente, mutante) => {
  const [busca, cambia] = [conSaltosDe(fuente, mutante.busca), conSaltosDe(fuente, mutante.cambia)];
  const veces = fuente.split(busca).length - 1;
  if (veces !== 1) throw new Error(`«${mutante.busca}» sale ${veces} veces: un mutante cambia algo que sale una sola vez.`);
  return fuente.replace(busca, () => cambia);
};

export const resumen = (carpeta, vivos, total) => [
  `${carpeta}: ${total - vivos.length} de ${total} mutantes cazados`,
  ...vivos.map(({ fichero, busca, cambia }) => `  vivo: ${fichero}: ${busca} → ${cambia}`),
];
