export const leer = (raw) => {
  try {
    return Object(JSON.parse(raw.toString()));
  } catch {
    return {};
  }
};

export const porQueNo = (err) => (err.sinSesion
  ? { type: 'error', message: 'Copilot no tiene sesión iniciada. Entra con tu cuenta en Configuración → Proveedores IA.', auth: 'copilot' }
  : { type: 'error', message: `Copilot no arrancó: ${err.message}. Comprueba su sesión en Configuración → Proveedores IA y, si es una versión antigua, actualízalo con «copilot update».` });
