import { isUuid } from '../../shared/ids.js';
import { CLAVE_DE_PODER, CLAVE_PUBLICABLE, NOMBRE_DE_BASE, TOKEN_DE_GRUPO, URL_DE_BASE } from './constantes.js';

const conForma = (valor, forma) => typeof valor === 'string' && forma.test(valor);

const filaValida = (fila) => isUuid(fila?.base_id) && conForma(fila.base_name, NOMBRE_DE_BASE) && conForma(fila.url, URL_DE_BASE) && conForma(fila.publishable_key, CLAVE_PUBLICABLE);

const baseDe = (filas) => ({
  id: `p-${filas[0].base_id}`,
  name: filas[0].base_name,
  url: filas[0].url,
  key: filas[0].publishable_key,
  tokens: [...new Set(filas.map((fila) => fila.group_token).filter((token) => conForma(token, TOKEN_DE_GRUPO)))],
  powerKey: conForma(filas[0].power_key, CLAVE_DE_PODER) ? filas[0].power_key : '',
});

export const baseDeLasFilas = (respuesta) => {
  const filas = Array.isArray(respuesta) ? respuesta.filter(filaValida) : [];
  return filas.length ? baseDe(filas) : null;
};
