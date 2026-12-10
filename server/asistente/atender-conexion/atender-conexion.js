import { leer } from './ayudantes.js';
import { crearRepartir, crearSoltar } from './ayudantes-mensajes.js';
import { BLOQUEADO } from './constantes.js';

export const crearAtenderConexion = ({ bloqueado, saludar, abiertos, delSocket, delChat }) => {
  const repartir = crearRepartir({ delSocket, delChat });
  const soltar = crearSoltar(abiertos);
  return (ws, req) => {
    if (bloqueado()) {
      ws.close(BLOQUEADO, 'bloqueado');
      return;
    }
    const conexion = { ws, req, abierto: null, empezando: false };
    saludar(conexion);
    ws.on('message', (trozo) => repartir(conexion, leer(trozo)));
    ws.on('close', () => soltar(conexion));
    ws.on('error', () => soltar(conexion));
  };
};
