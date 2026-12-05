import '../compartido/markdown.css';
import './en-directo.css';
import { cambiar, pensar } from './ayudantes-pintar.js';
import { yaResponde } from './ayudantes-reglas.js';
import { piezas } from './ayudantes.js';

export const crearEnDirecto = ({ casa, alPintar }) => {
  const e = piezas({ casa, alPintar });
  return {
    trabajar: () => cambiar(e, { trabajando: true }),
    decir: (dicho) => cambiar(e, { dicho, trabajando: e.estado.trabajando || Boolean(dicho) }),
    pensar: () => pensar(e),
    escribir: (texto) => cambiar(e, { escrito: e.estado.escrito + texto, dicho: '' }),
    recibir: (llegadas) => {
      if (yaResponde(llegadas)) cambiar(e, { escrito: '', dicho: '' });
    },
    preguntar: (preguntando) => cambiar(e, { preguntando }),
    acabar: () => cambiar(e, { trabajando: false, escrito: '', dicho: '' }),
    soltar: () => cambiar(e, { trabajando: false }),
  };
};
