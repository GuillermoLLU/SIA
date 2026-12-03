export default [
  { file: '../cancellable.js', find: "phase !== 'clear' && ", replace: '', tests: ['./cancellable.test.js'] },
  { file: '../cancellable.js', find: '!(phases === CSV_PHASES', replace: '(phases === CSV_PHASES', tests: ['./cancellable.test.js'] },
  { file: '../cancellable.js', find: "&& phase === 'compute')", replace: ')', tests: ['./cancellable.test.js'] },
  { file: '../cancellable.js', find: 'phases === CSV_PHASES &&', replace: 'true &&', tests: ['./cancellable.test.js'] },
  { file: '../reattach.js', find: '!busy && ', replace: '', tests: ['./reattach.test.js'] },
  { file: '../reattach.js', find: 'Object.hasOwn(TAREAS, task)', replace: 'TAREAS[task]', tests: ['./reattach.test.js'] },
];
