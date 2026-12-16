import type { E2EConfig } from 'e2e';
import { web } from '@e2e-dev/web';
const app = { url: 'http://127.0.0.1:0', command: {
  executable: 'node', args: ['scripts/serve-e2e-export.mjs', '{port}'],
  env: { NEXT_TELEMETRY_DISABLED: '1' }, log: '.e2e/logs/app.log',
}};
export default {
  tests: 'tests/**/*.e2e.ts',
  targets: [
    { name: 'desktop', engine: web({ viewport: { width: 1440, height: 900 } }), app },
    { name: 'mobile', engine: web({ viewport: { width: 375, height: 812 } }), app },
  ],
  workers: 1, cleanupTimeout: 90000, retries: 0, cache: 'off', trace: 'retain-on-failure',
} satisfies E2EConfig;
