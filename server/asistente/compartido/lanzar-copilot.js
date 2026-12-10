import { cerrarGrupo } from './ayudantes-lanzar.js';

export const crearLanzarCopilot = ({ spec, env, spawn, isWin }) => (argumentos) => {
  const { cmd, args } = spec(argumentos);
  const proceso = spawn(cmd, args, { env: env(), stdio: ['pipe', 'pipe', 'pipe'], windowsHide: true, detached: !isWin });
  return isWin ? proceso : Object.assign(proceso, { kill: () => cerrarGrupo(proceso.pid) });
};
