// Si se puede editar una nota de SIA: solo la propia y durante las 24 horas siguientes a escribirla (Editar una nota;
// Escalar, que completa la nota [ANTECEDENTES] propia en lugar de dejar otra) → el porqué no, o null
const PLAZO_MS = 24 * 60 * 60 * 1000;
export const YA_NO_EXISTE = 'Esa nota ya no existe.';
export const NO_ES_TUYA = 'Solo puedes editar tus propias notas.';
export const FUERA_DE_PLAZO = 'Una nota solo se puede editar durante las 24 horas siguientes a escribirla.';

export const problemaDeEditar = (nota, usuario, ahora) => {
  if (!nota) return YA_NO_EXISTE;
  if (nota.author_id !== usuario) return NO_ES_TUYA;
  return ahora.getTime() - new Date(nota.created_at).getTime() > PLAZO_MS ? FUERA_DE_PLAZO : null;
};
