import { esUnClicDeMas } from '../../ui/doble-clic.js';
import { setStatus } from '../../ui/dom.js';
import { sinRepetir } from '../../ui/sin-repetir.js';
import { camposDeJira, datosDeJira } from './ayudantes.js';
import { GUARDADO } from './constantes.js';

export const montarConectarJira = ({ api, configuracion }) => {
  const $ = (id) => document.getElementById(id);
  const url = $('jira-url-input'), token = $('jira-token-input'), estado = $('jira-status');
  const leer = async () => {
    setStatus(estado, '');
    try {
      const campos = camposDeJira(await api('/config'));
      url.value = campos.url;
      token.value = campos.token;
    } catch (error) { setStatus(estado, `no se pudo leer: ${error.message}`, 'bad'); }
  };
  const guardar = sinRepetir(async () => {
    try {
      await api('/config', { method: 'PUT', body: { jira: datosDeJira(url.value, token.value) } });
      setStatus(estado, GUARDADO, 'ok');
    } catch (error) { setStatus(estado, `no se pudo guardar: ${error.message}`, 'bad'); }
  });
  configuracion.onOpen(leer);
  $('jira-save').addEventListener('click', (e) => { if (!esUnClicDeMas(e)) guardar(); });
};
