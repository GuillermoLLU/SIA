import './usar-el-sandbox.css';
import { esUnClicDeMas } from '../../ui/doble-clic.js';
import { setStatus } from '../../ui/dom.js';
import { sinRepetir } from '../../ui/sin-repetir.js';
import { textoDelSandbox } from './ayudantes.js';
import { APAGADO, conectado, ENCENDIDO, PROBANDO, SIN_ENTORNO } from './constantes.js';

// El sandbox: encenderlo o apagarlo se guarda ya; con él encendido, «Probar Remedy» y el distintivo de la barra, siempre a
// la vista (se pinta al arrancar y al abrir Configuración)
export const montarUsarElSandbox = ({ api, configuracion }) => {
  const $ = (id) => document.getElementById(id);
  const interruptor = $('sandbox-on'), estado = $('sandbox-status'), distintivo = $('sandbox-badge'), tarjeta = $('sandbox-card'), probarBoton = $('sandbox-check');
  let sandbox = null;
  const pintar = (s) => {
    sandbox = s;
    interruptor.checked = Boolean(s?.on);
    $('sandbox-detail').textContent = textoDelSandbox(s);
    $('sandbox-state').textContent = s?.on ? 'Encendido' : '';
    $('sandbox-state').className = `conn-badge${s?.on ? ' ok' : ''}`;
    tarjeta.classList.toggle('on', Boolean(s?.on));
    probarBoton.hidden = !s?.on;
    distintivo.hidden = !s?.on;
  };
  const leer = async () => {
    setStatus(estado, '');
    try { pintar((await api('/config')).sandbox); } catch (error) { setStatus(estado, `no se pudo leer: ${error.message}`, 'bad'); }
  };
  interruptor.addEventListener('change', async () => {
    const on = interruptor.checked;
    try {
      await api('/config', { method: 'PUT', body: { sandbox: { on } } });
      pintar({ ...sandbox, on });
      setStatus(estado, on ? ENCENDIDO : APAGADO, 'ok');
    } catch (error) {
      interruptor.checked = !on;
      setStatus(estado, `no se pudo guardar: ${error.message}`, 'bad');
    }
  });
  const probar = sinRepetir(async () => {
    setStatus(estado, PROBANDO);
    try { setStatus(estado, conectado(await api('/config/remedy/check', { method: 'POST' })), 'ok'); } catch (error) { setStatus(estado, `${error.message}${SIN_ENTORNO}`, 'bad'); }
  });
  probarBoton.addEventListener('click', (e) => { if (!esUnClicDeMas(e)) probar(); });
  configuracion.onOpen(leer);
  // al arrancar, para el distintivo
  return leer();
};
