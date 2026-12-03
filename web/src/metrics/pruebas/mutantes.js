export default [
  { file: '../cancellable.js', find: "'jira', ", replace: '', tests: ['./cancellable.test.js'] },
  { file: '../cancellable.js', find: "'compute', ", replace: '', tests: ['./cancellable.test.js'] },
  { file: '../cancellable.js', find: ", 'clear'", replace: '', tests: ['./cancellable.test.js'] },
  { file: '../cancellable.js', find: '![', replace: '[', tests: ['./cancellable.test.js'] },
  { file: '../reattach.js', find: '!busy && ', replace: '', tests: ['./reattach.test.js'] },
  { file: '../reattach.js', find: 'Object.hasOwn(TAREAS, task)', replace: 'TAREAS[task]', tests: ['./reattach.test.js'] },
];
