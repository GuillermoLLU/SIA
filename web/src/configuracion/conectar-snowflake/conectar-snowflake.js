import { esUnClicDeMas } from '../../ui/doble-clic.js';
import { setStatus } from '../../ui/dom.js';
import { sinRepetir } from '../../ui/sin-repetir.js';
import { demasiadoLargo, usuarioDe } from './ayudantes.js';
import { GUARDADO, MAXIMO_DEL_USUARIO } from './constantes.js';

export const montarConectarSnowflake = ({ api, configuracion }) => {
  const $ = (id) => document.getElementById(id);
  const usuario = $('sf-user-input'), estado = $('sf-status');
  const leer = async () => {
    setStatus(estado, '');
    try { usuario.value = usuarioDe(await api('/config')); } catch (error) { setStatus(estado, `no se pudo leer: ${error.message}`, 'bad'); }
  };
  const guardar = sinRepetir(async () => {
    if (demasiadoLargo(usuario.value)) return setStatus(estado, `el usuario admite como mucho ${MAXIMO_DEL_USUARIO} caracteres`, 'bad');
    try {
      await api('/config', { method: 'PUT', body: { snowflake: { user: usuario.value } } });
      setStatus(estado, GUARDADO, 'ok');
    } catch (error) { setStatus(estado, `no se pudo guardar: ${error.message}`, 'bad'); }
  });
  configuracion.onOpen(leer);
  $('sf-save').addEventListener('click', (e) => { if (!esUnClicDeMas(e)) guardar(); });
};
