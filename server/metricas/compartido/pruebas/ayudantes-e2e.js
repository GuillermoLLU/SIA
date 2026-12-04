import fs from 'node:fs';
import path from 'node:path';
import { abrirBridge } from '../../../shared/pruebas/ayudantes-e2e.js';
import { ELENA, SNOWFLAKE_FALSO, USUARIO_DE_SNOWFLAKE } from './constantes-e2e.js';

const conConfiguracion = (casa, snowflake) => {
  fs.mkdirSync(path.join(casa, '.sia'), { recursive: true });
  fs.writeFileSync(path.join(casa, '.sia', 'config.json'), JSON.stringify({ snowflake }));
};

export const abrirConMetricas = async (t, { usuario = ELENA, filas = [], vpn = 'dentro', snowflake = USUARIO_DE_SNOWFLAKE } = {}) => {
  const casa = {};
  const bridge = await abrirBridge(t, usuario, {
    entorno: (carpeta) => {
      casa.carpeta = carpeta;
      conConfiguracion(carpeta, snowflake);
      return { NODE_OPTIONS: `--import=${SNOWFLAKE_FALSO}`, SIA_E2E_SNOWFLAKE: JSON.stringify(filas), SIA_E2E_VPN: vpn };
    },
  });
  const api = `http://127.0.0.1:${Number(new URL(bridge.socket).port) + 1}/api`;
  return { ...bridge, api, casa: () => casa.carpeta };
};
