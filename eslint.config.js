import js from '@eslint/js'
import globals from 'globals'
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

export default defineConfig([
  globalIgnores(['dist', 'node_modules', 'src/web/**']),
  {
    files: ['src/**/*.{ts,tsx,mts,cts}'],
    extends: [js.configs.recommended, tseslint.configs.recommended],
    languageOptions: {
      globals: globals.node,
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
  // Clean Architecture: Shared no puede depender de ninguna capa
  {
    files: ['src/shared/**/*.{ts,tsx}'],
    rules: {
      'no-restricted-imports': [
        'error',
        {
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
  // Clean Architecture: Domain es puro (solo depende de domain y shared)
  {
    files: ['src/domain/**/*.{ts,tsx}'],
    rules: {
      'no-restricted-imports': [
        'error',
        {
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
  // Clean Architecture: Application solo depende de domain, application y shared
  {
    files: ['src/application/**/*.{ts,tsx}'],
    rules: {
      'no-restricted-imports': [
        'error',
        {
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
  // Clean Architecture: Infrastructure no puede depender de presentation
  {
    files: ['src/infrastructure/**/*.{ts,tsx}'],
    rules: {
      'no-restricted-imports': [
        'error',
        {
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
  // Clean Architecture: Presentation no puede depender directamente de infrastructure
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
                'Clean Architecture: presentation no puede importar directamente desde infrastructure. Inyecta casos de uso desde el composition root.',
            },
          ],
        },
      ],
    },
  },
])
