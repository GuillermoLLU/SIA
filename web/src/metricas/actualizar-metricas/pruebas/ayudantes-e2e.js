import fs from 'node:fs';
import path from 'node:path';
import { abrirSia } from '../../../ui/pruebas/ayudantes-e2e.js';
import { conMarca } from '../../../ui/pruebas/ayudantes-marcas.js';
import { FILAS, SNOWFLAKE_FALSO, USUARIO_DE_SNOWFLAKE } from './constantes-e2e.js';

const conSnowflake = (casa, vpn) => {
  fs.mkdirSync(path.join(casa, '.sia'), { recursive: true });
  fs.writeFileSync(path.join(casa, '.sia', 'config.json'), JSON.stringify({ snowflake: USUARIO_DE_SNOWFLAKE }));
  return { NODE_OPTIONS: `--import=${SNOWFLAKE_FALSO}`, SIA_E2E_SNOWFLAKE: JSON.stringify(FILAS), SIA_E2E_VPN: vpn };
};

export const abrirConSnowflake = (t, { vpn = 'dentro', preparar } = {}) => abrirSia(t, { preparar, entorno: (casa) => conSnowflake(casa, vpn) });

export const actualizacionesDe = (pagina) => {
  const actualizaciones = [];
  pagina.on('request', (peticion) => { if (peticion.url().includes('/metrics/update')) actualizaciones.push(peticion.method()); });
  return actualizaciones;
};

export const comprobacionDe = (pagina) => pagina.waitForResponse((respuesta) => respuesta.url().includes('/metrics/ready'));

export const arrastrarDeLaTarjetaAlFondo = async (pagina) => {
  const tarjeta = await pagina.locator(`${conMarca('aviso-de-red-de-la-actualizacion')} > *`).boundingBox();
  await pagina.mouse.move(tarjeta.x + 30, tarjeta.y + 30);
  await pagina.mouse.down();
  await pagina.mouse.move(tarjeta.x + 30, tarjeta.y + tarjeta.height + 60, { steps: 5 });
  await pagina.mouse.up();
};
