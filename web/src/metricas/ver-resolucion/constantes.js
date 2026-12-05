export const EMPRESAS = ['Indra', 'T-Systems', 'Sin asignar / fuera'];
export const TARJETAS = ['SGA', 'SISU', 'PRIO', 'Sin tarjeta'];
export const MODULOS_DE_LA_PERSONA = 15;
export const SIN_RESOLVER = 8;
export const ESCALADA = 131072;
export const ESTADOS = [['En cola', 'En Asignada: sin coger o de vuelta a la cola. Incluye lo que espera a otros sin pasar a Pendiente.'], ['En curso', 'En En curso.'],
  ['Espera cliente', 'En Pendiente del centro o del cliente.'], ['Espera tercero', 'En Pendiente de un tercero.'], ['Otro motivo', 'En Pendiente por otro motivo o sin motivo.']];
export const TRAMOS = [['Menos de 24 h', [0, 1, 2, 3], 'high'], ['De 24 a 168 h', [4, 5], null], ['Más de 168 h', [6, 7], 'low']];
