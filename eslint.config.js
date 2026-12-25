import securityRulesPlugin from '@firebase/eslint-plugin-security-rules';

export default [
  { ignores: ['dist/**/*', 'node_modules/**/*', 'android/**/*'] },
  {
    files: ['firestore.rules'],
    ...securityRulesPlugin.configs['flat/recommended'],
  },
];
