export const revisarEquipo = (revisarClaves, sesion) => {
  if (!sesion.user.views.includes('people')) return;
  revisarClaves(sesion.accessToken)
    .then((problemas) => problemas.forEach((problema) => console.warn(`[sia] clave de poder de una persona: ${problema}`)))
    .catch((error) => console.warn(`[sia] no se pudieron revisar las claves de las personas: ${error.message}`));
};
