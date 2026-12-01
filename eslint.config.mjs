import js from '@eslint/js';
import tseslint from 'typescript-eslint';
import eslintConfigPrettier from 'eslint-config-prettier';

export default [
  {
    ignores: [
      'node_modules/**',
      'evaluation/**',
      'tests/baseline/**',
      'test-results/**',
      'playwright-report/**',
      'blob-report/**',
      '.playwright-mcp/**',
      'playwright/.cache/**',
      'playwright/.auth/**',
      'dist/**',
      'coverage/**',
    ],
  },

  js.configs.recommended,

  ...tseslint.configs.recommended,

  {
    files: ['**/*.ts'],
    rules: {
      '@typescript-eslint/no-explicit-any': 'warn',

      '@typescript-eslint/no-unused-vars': [
        'error',
        {
          argsIgnorePattern: '^_',
          varsIgnorePattern: '^_',
        },
      ],

      'no-console': 'off',
    },
  },

  eslintConfigPrettier,
];
