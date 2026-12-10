import { mandar } from '../compartido/mandar.js';

export const crearSaludar = ({ base, ponerAlDiaSkills, instalado, skillsDe, abiertos }) => ({ ws }) => {
  ponerAlDiaSkills(base());
  mandar(ws, { type: 'hello', copilot: { available: instalado() }, skills: skillsDe(base()), sessions: abiertos.lista() });
};
