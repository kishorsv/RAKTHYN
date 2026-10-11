import firebaseRulesPlugin from '@firebase/eslint-plugin-security-rules';

export default [
  {
    ignores: ['dist/**/*', 'node_modules/**/*', 'bun.lock']
  },
  firebaseRulesPlugin.configs['flat/recommended']
];
