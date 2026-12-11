import {defineConfig,devices} from '@playwright/test';

const origin='http://127.0.0.1:4173';
const baseURL=origin+'/ludoteca/';
export default defineConfig({
  testDir:'./e2e',
  workers:1,
  forbidOnly:Boolean(process.env.CI),
  reporter:'list',
  use:{...devices['Pixel 7'],baseURL,trace:'retain-on-failure'},
  webServer:{command:'node scripts/serve-test-build.js',url:baseURL}
});
