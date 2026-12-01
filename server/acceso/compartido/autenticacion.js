import { contexto, entrar, estadoInicial, revisarPerfil, salir } from './ayudantes-autenticacion.js';

export const crearAutenticacion = ({ platform, readConfig, writeConfig }) => {
  const deps = { platform, readConfig, writeConfig };
  const estado = estadoInicial(deps);
  return {
    login: (email, password, recordar) => entrar(estado, deps, { email, password, recordar }),
    context: (token, opciones) => contexto(estado, deps, token, opciones),
    refreshProfile: (token) => revisarPerfil(estado, token),
    logout: (token) => salir(estado, deps, token),
  };
};
