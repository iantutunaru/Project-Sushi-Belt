// Measurement sweeps on the rules core (tools/*.probe.ts), run by `npm run probe`. Kept out of `npm test`:
// a probe prints numbers and takes seconds, it does not pass or fail.
import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    include: ['tools/**/*.probe.ts'],
    environment: 'node',
  },
});
