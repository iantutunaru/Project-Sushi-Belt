// Unit tests for the rules core (SB-T06-Q5). Kept apart from vite.config.ts so the build config stays the game's.
import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    include: ['src/**/*.test.ts'],
    environment: 'node',
  },
});
