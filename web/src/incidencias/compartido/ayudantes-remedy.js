// SIA aún no escribe en Remedy: lo que relaciona o quita hay que hacerlo allí a mano, y el aviso dice qué.
const enTexto = (relaciones) => `${relaciones.map((relacion) => relacion.child).join(', ')} como ${relaciones.length === 1 ? 'hija' : 'hijas'} de ${relaciones[0].parent}`;

export const faltaEstablecerEnRemedy = (relaciones) => `Falta establecer ${relaciones.length === 1 ? 'la relación' : 'las relaciones'} en Remedy: ${enTexto(relaciones)}.`;

export const faltaQuitarEnRemedy = (relacion) => `Falta quitar la relación en Remedy: ${enTexto([relacion])}.`;
