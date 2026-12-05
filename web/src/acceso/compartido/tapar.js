import './puerta.css';

export const taparPantalla = (html) => {
  const app = document.querySelector('.app');
  document.body.classList.add('locked');
  app.inert = true;
  const el = document.createElement('div');
  el.className = 'lock-gate';
  el.innerHTML = html;
  document.body.appendChild(el);
  return { app, el };
};

export const destaparPantalla = ({ app, el }) => {
  el.remove();
  document.body.classList.remove('locked');
  app.inert = false;
};
