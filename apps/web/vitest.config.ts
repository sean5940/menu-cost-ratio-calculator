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
    // 에뮬레이터 안(emulators:exec 가 이 값을 넣는다)에서는 시험 파일을 차례로 돌린다.
    // 인수 시험 둘이 같은 preregistrations 를 비우고 세서, 나란히 돌면 서로 문서 수를 틀리게 만든다.
    fileParallelism: process.env.FIRESTORE_EMULATOR_HOST === undefined,
  },
});

export default config;
