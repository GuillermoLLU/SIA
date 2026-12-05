import './paleta-de-skills.css';
import { piezas } from './ayudantes.js';
import { alAtajo, alDescribir, alElegir, alEscribir, alPulsar, alternar } from './ayudantes-gestos.js';

export const montarPaletaDeSkills = ({ casa, hayChat, mandar }) => {
  const e = piezas({ casa, hayChat, mandar });
  e.paleta.addEventListener('mousedown', (evento) => alPulsar(e, evento));
  e.busqueda.addEventListener('input', () => alEscribir(e));
  e.busqueda.addEventListener('keydown', (evento) => alElegir(e, evento));
  e.descripcion.addEventListener('keydown', (evento) => alDescribir(e, evento));
  document.addEventListener('keydown', (evento) => alAtajo(e, evento), true);
  return { alternar: () => alternar(e), ponerSkills: (skills) => { e.skills = skills; } };
};
