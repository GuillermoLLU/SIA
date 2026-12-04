export const mostrarError = (f, texto) => {
  const error = f.querySelector('.iss-act-err');
  error.textContent = texto;
  error.hidden = false;
};

export const esconderError = (f) => {
  f.querySelector('.iss-act-err').hidden = true;
};

export const camposDe = (f) => Object.fromEntries(new FormData(f));
