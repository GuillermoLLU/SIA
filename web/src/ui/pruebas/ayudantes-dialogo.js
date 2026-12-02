export const pieza = (selector) => document.querySelector(selector);

export const abierto = () => !pieza('#dialog-overlay').hidden;

export const tapado = () => abierto() && pieza('.modal').hidden;

export const botones = () => [...document.querySelectorAll('#dialog-actions button')].map((boton) => [boton.className, boton.textContent]);
