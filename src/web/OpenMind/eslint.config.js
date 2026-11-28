import js from '@eslint/js'
import globals from 'globals'
import reactHooks from 'eslint-plugin-react-hooks'
import reactRefresh from 'eslint-plugin-react-refresh'
import tseslint from 'typescript-eslint'
import { defineConfig, globalIgnores } from 'eslint/config'

const layerPatterns = (layer) => [
  `@${layer}`,
  `@${layer}/**`,
  `@/${layer}`,
  `@/${layer}/**`,
  `**/${layer}`,
  `**/${layer}/**`,
]

const uiFrameworkImports = [
  {
    name: 'react',
    message: 'Clean Architecture: esta capa no debe depender de React.',
  },
  {
    name: 'react-dom',
    message: 'Clean Architecture: esta capa no debe depender de React DOM.',
  },
]

export default defineConfig([
  globalIgnores(['dist', 'node_modules']),
  {
    files: ['**/*.{ts,tsx}'],
    extends: [
      js.configs.recommended,
      tseslint.configs.recommended,
      reactHooks.configs.flat.recommended,
      reactRefresh.configs.vite,
    ],
    languageOptions: {
      globals: globals.browser,
    },
    rules: {
      '@typescript-eslint/consistent-type-imports': [
        'error',
        { prefer: 'type-imports', fixStyle: 'separate-type-imports' },
      ],
      '@typescript-eslint/no-unused-vars': [
        'error',
        { argsIgnorePattern: '^_', varsIgnorePattern: '^_' },
      ],
      '@typescript-eslint/no-explicit-any': 'warn',
    },
  },
  {
    files: ['vite.config.ts', 'api/**/*.ts'],
    languageOptions: {
      globals: globals.node,
    },
  },
  // Clean Architecture: Shared no puede depender de ninguna capa ni de React
  {
    files: ['src/shared/**/*.{ts,tsx}'],
    rules: {
      'no-restricted-imports': [
        'error',
        {
          paths: uiFrameworkImports,
          patterns: [
            {
              group: [
                ...layerPatterns('domain'),
                ...layerPatterns('application'),
                ...layerPatterns('infrastructure'),
                ...layerPatterns('presentation'),
              ],
              message:
                'Clean Architecture: shared no puede importar desde domain, application, infrastructure ni presentation.',
            },
          ],
        },
      ],
    },
  },
  // Clean Architecture: Domain es puro (sin React ni capas externas)
  {
    files: ['src/domain/**/*.{ts,tsx}'],
    rules: {
      'no-restricted-imports': [
        'error',
        {
          paths: uiFrameworkImports,
          patterns: [
            {
              group: [
                ...layerPatterns('application'),
                ...layerPatterns('infrastructure'),
                ...layerPatterns('presentation'),
              ],
              message:
                'Clean Architecture: domain no puede importar desde application, infrastructure ni presentation.',
            },
          ],
        },
      ],
    },
  },
  // Clean Architecture: Application solo depende de domain, application y shared (sin React)
  {
    files: ['src/application/**/*.{ts,tsx}'],
    rules: {
      'no-restricted-imports': [
        'error',
        {
          paths: uiFrameworkImports,
          patterns: [
            {
              group: [
                ...layerPatterns('infrastructure'),
                ...layerPatterns('presentation'),
              ],
              message:
                'Clean Architecture: application no puede importar desde infrastructure ni presentation. Usa puertos/interfaces de domain.',
            },
          ],
        },
      ],
    },
  },
  // Clean Architecture: Infrastructure no depende de presentation ni de React
  {
    files: ['src/infrastructure/**/*.{ts,tsx}'],
    rules: {
      'no-restricted-imports': [
        'error',
        {
          paths: uiFrameworkImports,
          patterns: [
            {
              group: [...layerPatterns('presentation')],
              message:
                'Clean Architecture: infrastructure no puede importar desde presentation.',
            },
          ],
        },
      ],
    },
  },
  // Clean Architecture: Presentation no importa directamente desde infrastructure
  {
    files: ['src/presentation/**/*.{ts,tsx}'],
    rules: {
      'no-restricted-imports': [
        'error',
        {
          patterns: [
            {
              group: [...layerPatterns('infrastructure')],
              message:
                'Clean Architecture: presentation no puede importar directamente desde infrastructure. Inyecta los casos de uso desde el composition root (main.tsx).',
            },
          ],
        },
      ],
    },
  },
])
