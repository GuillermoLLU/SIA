import { esUnClicDeMas } from '../../ui/doble-clic.js';
import { setStatus } from '../../ui/dom.js';
import { sinRepetir } from '../../ui/sin-repetir.js';
import { camposDeRemedy, datosDeRemedy } from './ayudantes.js';
import { conectado, GUARDADO, PROBANDO } from './constantes.js';

// El acceso a Remedy: la URL de su API, el usuario y la contraseña. Guardar los guarda; Probar los guarda y entra con
// ellos (la conexión que se prueba es la que se usa: con el sandbox encendido, la del sandbox)
export const montarConectarRemedy = ({ api, configuracion }) => {
  const $ = (id) => document.getElementById(id);
  const url = $('remedy-url-input'), usuario = $('remedy-user-input'), contrasena = $('remedy-password-input'), estado = $('remedy-status');
  const leer = async () => {
    setStatus(estado, '');
    try {
      const campos = camposDeRemedy(await api('/config'));
      url.value = campos.url;
      usuario.value = campos.usuario;
      contrasena.value = campos.contrasena;
    } catch (error) { setStatus(estado, `no se pudo leer: ${error.message}`, 'bad'); }
  };
  const guardarLoEscrito = () => api('/config', { method: 'PUT', body: { remedy: datosDeRemedy(url.value, usuario.value, contrasena.value) } });
  const guardar = sinRepetir(async () => {
    try {
      await guardarLoEscrito();
      setStatus(estado, GUARDADO, 'ok');
    } catch (error) { setStatus(estado, `no se pudo guardar: ${error.message}`, 'bad'); }
  });
  const probar = sinRepetir(async () => {
    setStatus(estado, PROBANDO);
    try {
      await guardarLoEscrito();
      setStatus(estado, conectado(await api('/config/remedy/check', { method: 'POST' })), 'ok');
    } catch (error) { setStatus(estado, error.message, 'bad'); }
  });
  configuracion.onOpen(leer);
  $('remedy-save').addEventListener('click', (e) => { if (!esUnClicDeMas(e)) guardar(); });
  $('remedy-check').addEventListener('click', (e) => { if (!esUnClicDeMas(e)) probar(); });
};
