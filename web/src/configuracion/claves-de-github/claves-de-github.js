import './claves-de-github.css';
import { esUnClicDeMas } from '../../ui/doble-clic.js';
import { setStatus } from '../../ui/dom.js';
import { sinRepetir } from '../../ui/sin-repetir.js';
import { alternarClave, anadirClave, clavesDe, quitarClave } from './ayudantes.js';
import { pintarLasClaves } from './ayudantes-lista.js';

export const montarClavesDeGithub = ({ api, configuracion }) => {
  const $ = (id) => document.getElementById(id);
  const lista = $('gh-list'), nombre = $('gh-name-input'), token = $('gh-token-input'), estado = $('gh-status');
  const claves = { actuales: { keys: [], activeId: null } };
  const guardar = sinRepetir(async (siguiente) => {
    claves.actuales = { keys: siguiente.keys, activeId: siguiente.activeId };
    try {
      await api('/config', { method: 'PUT', body: { github: claves.actuales } });
      setStatus(estado, siguiente.message, 'ok');
    } catch (error) { setStatus(estado, `no se pudo guardar: ${error.message}`, 'bad'); }
    pintar();
  });
  const pintar = () => pintarLasClaves(lista, claves.actuales, { alAlternar: (id) => guardar(alternarClave(claves.actuales, id)), alQuitar: (id) => guardar(quitarClave(claves.actuales, id)) });
  const leer = async () => {
    setStatus(estado, '');
    try {
      claves.actuales = clavesDe(await api('/config'));
      nombre.value = ''; token.value = '';
      pintar();
    } catch (error) { setStatus(estado, `no se pudo leer: ${error.message}`, 'bad'); }
  };
  $('gh-save').addEventListener('click', (e) => {
    if (esUnClicDeMas(e)) return;
    const siguiente = anadirClave(claves.actuales, { name: nombre.value, token: token.value, id: `gh${Date.now().toString(36)}` });
    if (siguiente.error) return setStatus(estado, siguiente.error, 'bad');
    nombre.value = ''; token.value = '';
    guardar(siguiente);
  });
  configuracion.onOpen(leer);
};
