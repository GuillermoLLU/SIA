export default [
  { file: '../clicks.js', find: 'clicks <= 1', replace: 'clicks < 1', tests: ['./clicks.test.js'] },
  { file: '../clicks.js', find: 'clicks <= 1', replace: 'clicks <= 2', tests: ['./clicks.test.js'] },
  { file: '../clicks.js', find: 'onBackdrop && clicks === 1', replace: 'onBackdrop || clicks === 1', tests: ['./clicks.test.js'] },
  { file: '../clicks.js', find: 'clicks === 1', replace: 'clicks >= 1', tests: ['./clicks.test.js'] },
  { file: '../quick-bar.js', find: "now === k ? 'mt-on' : ''", replace: "''", tests: ['../presets.test.js'] },
  { file: '../quick-bar.js', find: 'aria-pressed="${now === k}"', replace: 'aria-pressed="${now !== k}"', tests: ['../presets.test.js'] },
  { file: '../quick-bar.js', find: "${now === k ? '' : ' data-tip", replace: "${now !== k ? '' : ' data-tip", tests: ['../presets.test.js'] },
  { file: '../phases.js', find: "C.fl[i] & BAD_ESCALATION ? 'bad' : C.fl[i] & JIRA_OPEN", replace: "C.fl[i] & CLOSED_BEFORE_JIRA ? 'bad' : C.fl[i] & JIRA_OPEN", tests: ['./phases-out.test.js', '../phases.test.js'] },
  { file: '../phases.js', find: "C.fl[i] & CLOSED_BEFORE_JIRA ? 'early'", replace: "C.fl[i] & BAD_ESCALATION ? 'early'", tests: ['./phases-out.test.js', '../phases.test.js'] },
  { file: '../phases.js', find: "out[the === PREVIOUS ? 'previous' : C.fl[i] & BAD_ESCALATION ? 'bad' : 'none']", replace: "out[the === PREVIOUS ? 'previous' : 'none']", tests: ['./phases-out.test.js', '../phases.test.js'] },
];
