import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    include: ['packages/*/test/**/*.test.ts', 'scripts/**/*.test.mjs'],
    environment: 'node',
    // Cinq secondes par défaut : assez pour repérer un test bloqué, trop peu pour un calcul honnête quand
    // la machine de contrôle est chargée. Le 27/12/2026, un test de deux secondes en a pris cinq et demie.
    testTimeout: 30_000,
    coverage: { reporter: ['text', 'lcov'], include: ['packages/*/src/**'] },
  },
});
