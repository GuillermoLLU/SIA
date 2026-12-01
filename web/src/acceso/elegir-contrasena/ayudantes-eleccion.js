import { sinRepetir } from '../compartido/sin-repetir.js';
import { guardar, montarEleccion } from './ayudantes.js';

export const abrirEleccion = ({ api, logoHtml, corpHtml }) => new Promise((resolver) => {
  const p = montarEleccion(logoHtml, corpHtml);
  const guardarUnaVez = sinRepetir(() => guardar(p, api, resolver));
  p.form.addEventListener('submit', (evento) => {
    evento.preventDefault();
    guardarUnaVez();
  });
  p.clave.focus();
});
