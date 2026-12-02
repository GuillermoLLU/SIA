export const crearLanzarCopilot = ({ spec, env, spawn }) => (argumentos) => {
  const { cmd, args } = spec(argumentos);
  return spawn(cmd, args, { env: env(), stdio: ['pipe', 'pipe', 'pipe'], windowsHide: true });
};
