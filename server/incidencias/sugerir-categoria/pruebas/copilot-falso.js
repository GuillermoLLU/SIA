let pregunta = '';
process.stdin.on('data', (trozo) => { pregunta += trozo; });
process.stdin.on('end', () => {
  const primera = pregunta.match(/^- ([^:\n]+)/m);
  process.stdout.write(primera ? `${primera[1]}\nPropuesta de la prueba.\n` : 'NINGUNA\n');
});
