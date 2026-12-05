export const conSesion = (autenticacion, tarea) => async (token) => {
  try {
    const sesion = await autenticacion.context(token);
    if (sesion) await tarea(sesion);
  } catch (error) {
    console.warn(`[sia] no se pudo cargar el conocimiento asignado: ${error.message}`);
  }
};
