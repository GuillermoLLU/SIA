export const copiar = async (texto, campo, toast) => {
  try {
    await navigator.clipboard.writeText(texto);
    toast('Copiado');
  } catch {
    campo?.select();
    toast('Selecciónalo y cópialo con ⌘C');
  }
};
