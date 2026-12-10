export const piezasDeLaVentana = () => {
  const $ = (id) => document.getElementById(id);
  const ventana = $('settings-modal'), inicio = $('settings-home');
  return {
    ventana, inicio, boton: $('settings-btn'), cerrar: $('settings-close'), version: $('settings-version'), titulo: $('settings-title'), flecha: $('settings-back'),
    cajas: [...inicio.querySelectorAll('.settings-box')], secciones: [...ventana.querySelectorAll('.settings-pane')], cuerpo: ventana.querySelector('.settings-layout'),
  };
};
