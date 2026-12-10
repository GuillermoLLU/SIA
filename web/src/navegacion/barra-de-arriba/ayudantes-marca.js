export const montarLaMarca = (host, logo) => {
  const marca = document.createElement('div');
  marca.className = 'top-brand';
  marca.innerHTML = `<span class="top-brand-itx" role="img" aria-label="Inditex">${logo}</span><i></i><span class="top-brand-name">SIA</span><span class="top-title" data-marca="titulo-de-la-seccion" aria-live="polite"></span>`;
  host.append(marca);
};

export const cambiarElTitulo = (elemento, titulo) => {
  if (elemento.textContent === titulo) return;
  elemento.textContent = titulo;
  elemento.classList.remove('in');
  void elemento.offsetWidth;
  elemento.classList.add('in');
};
