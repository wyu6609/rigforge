import {defineConfig} from '@playwright/test';
export default defineConfig({
 testDir:'./e2e',testMatch:'**/smoke.spec.ts',
 use:{baseURL:'http://127.0.0.1:5179/rigforge/',launchOptions:{args:['--enable-unsafe-swiftshader']}},
 webServer:{command:'npm run preview -- --host 127.0.0.1 --port 5179 --strictPort --base /rigforge/',url:'http://127.0.0.1:5179/rigforge/',reuseExistingServer:false},
});
