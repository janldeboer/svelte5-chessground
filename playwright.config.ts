import { defineConfig, devices } from '@playwright/test';

export default defineConfig({
	testDir: './tests/browser',
	fullyParallel: true,
	forbidOnly: !!process.env.CI,
	retries: 0,
	workers: 3,
	reporter: 'list',
	use: { baseURL: 'http://127.0.0.1:4175', trace: 'retain-on-failure' },
	projects: [
		{ name: 'chromium', use: { ...devices['Desktop Chrome'] } },
		{ name: 'firefox', use: { ...devices['Desktop Firefox'] } },
		{ name: 'webkit', use: { ...devices['Desktop Safari'] } },
		{ name: 'mobile-webkit', use: { ...devices['iPhone 13'] } }
	],
	webServer: {
		command: 'npx vite --config tests/vite.config.ts',
		url: 'http://127.0.0.1:4175',
		reuseExistingServer: false
	}
});
