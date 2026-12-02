export const lista = (valor, forma) => valor.split(',').map((parte) => parte.trim()).filter((parte) => forma.test(parte));
