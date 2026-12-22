import js from '@eslint/js'
import globals from 'globals'
import reactHooks from 'eslint-plugin-react-hooks'
import reactRefresh from 'eslint-plugin-react-refresh'
import tseslint from 'typescript-eslint'
import prettier from 'eslint-config-prettier'
import { defineConfig, globalIgnores } from 'eslint/config'

export default defineConfig([
  // supabase/functions is Deno code that runs on Supabase, not in the browser: it has its own globals
  // (Deno) and its own imports, and the app's TypeScript and lint settings do not apply to it.
  globalIgnores(['dist', 'node_modules', 'reference', 'docs', 'supabase/functions']),
  {
    files: ['**/*.{ts,tsx}'],
    extends: [
      js.configs.recommended,
      tseslint.configs.recommended,
      reactHooks.configs.flat['recommended-latest'],
      reactRefresh.configs.vite,
    ],
    languageOptions: {
      ecmaVersion: 2023,
      globals: globals.browser,
    },
  },
  // Must come last: turns off ESLint rules that clash with Prettier formatting.
  prettier,
])
