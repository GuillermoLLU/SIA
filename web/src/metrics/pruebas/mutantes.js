export default [
  { file: '../cancellable.js', find: "'jira', ", replace: '', tests: ['./cancellable.test.js'] },
  { file: '../cancellable.js', find: "'compute', ", replace: '', tests: ['./cancellable.test.js'] },
  { file: '../cancellable.js', find: ", 'clear'", replace: '', tests: ['./cancellable.test.js'] },
  { file: '../cancellable.js', find: '![', replace: '[', tests: ['./cancellable.test.js'] },
];
