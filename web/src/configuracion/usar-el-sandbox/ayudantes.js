// El sandbox, en palabras: adónde va cada cosa con él encendido o apagado
export const textoDelSandbox = (sandbox) => (sandbox?.on
  ? `Encendido: Remedy en ${sandbox.remedy.baseUrl} (usuario ${sandbox.remedy.user}) y Jira en ${sandbox.jira.baseUrl}. Arranca el entorno con npm run sandbox.`
  : 'Apagado: SIA usa el Remedy y el Jira de tus credenciales.');
