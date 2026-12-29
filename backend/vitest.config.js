import { defineConfig } from 'vitest/config';

export default defineConfig({
    test: {
        setupFiles: ['./tests/setup.js'], // Roda antes de cada arquivo de teste.
    },
});