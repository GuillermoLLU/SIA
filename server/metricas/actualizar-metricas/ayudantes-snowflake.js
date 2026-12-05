import { isCertError } from '../../shared/certs.js';
import { clientNetworkError } from '../../shared/client-network.js';
import { EXPLICACIONES, FUERA_DE_LA_VPN, SIN_RED } from './constantes-snowflake.js';

export const falla = (mensaje, estado = 503) => Object.assign(new Error(mensaje), { status: estado });

export const fueraDeLaVpn = () => clientNetworkError('vpn', FUERA_DE_LA_VPN);

const sinCertificados = (ayuda) => clientNetworkError('certs', `Faltan los certificados del cliente en este equipo: ${ayuda ? 'instálalos con la guía de certificados (la del aviso de inicio de sesión)' : 'pide a soporte la guía de certificados, instálalos'} y vuelve a actualizar. No hace falta reiniciar SIA.`, ayuda);

export const explicar = (error, ayuda = '') => {
  const codigo = String(error?.code || '');
  if (EXPLICACIONES[codigo]) return falla(EXPLICACIONES[codigo]);
  if (isCertError(error)) return sinCertificados(ayuda);
  if (codigo === '401001' || SIN_RED.test(`${codigo} ${error?.message}`)) return fueraDeLaVpn();
  return falla(`Snowflake: ${error?.message || 'error desconocido'}`);
};

export const sinConector = (error) => {
  if (error?.code === 'ERR_MODULE_NOT_FOUND' || /snowflake-sdk/.test(error?.message || '')) {
    return falla('Falta el conector de Snowflake en esta copia de SIA: en server/ ejecuta npm install y vuelve a arrancar SIA.');
  }
  return falla(`No se pudo cargar el conector de Snowflake: ${error?.message || 'error desconocido'}`);
};

export const ejecutar = (conexion, sqlText) => new Promise((listo, mal) => conexion.execute({ sqlText, complete: (error) => (error ? mal(error) : listo()) }));

export const vaciosANada = (fila) => Object.fromEntries(Object.entries(fila).map(([columna, valor]) => [columna, valor ?? '']));

export const cerrar = (conexion) => new Promise((listo) => conexion.destroy(() => listo()));
