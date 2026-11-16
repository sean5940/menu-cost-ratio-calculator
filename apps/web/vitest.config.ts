import react from '@vitejs/plugin-react';
import { configDefaults, defineConfig } from 'vitest/config';

// 환경은 기본 node 다. jsdom 이 필요한 시험은 파일 머리 `// @vitest-environment jsdom` 으로 고른다.
const config = defineConfig({
  plugins: [react()],
  test: {
    setupFiles: ['test/acceptance/support/setup.ts'],
    exclude: [...configDefaults.exclude, 'out/**', '.next/**'],
    testTimeout: 20000,
    hookTimeout: 20000,
  },
});

export default config;
