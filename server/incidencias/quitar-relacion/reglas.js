export const enlaceAQuitar = (id, hija, enlaces) => enlaces.find((enlace) => enlace.hija === hija && (enlace.padre === id || enlace.hija === id)) ?? null;

export const notasDeLaCorreccion = ({ padre, hija }) => [
  [hija, `Corrección: ya no es hija de ${padre}; se quita la relación de recurrencia.`],
  [padre, `Corrección: ${hija} ya no es su hija; se quita la relación de recurrencia.`],
];
