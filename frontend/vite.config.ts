import react from '@vitejs/plugin-react';
import { defineConfig } from 'vitest/config';

const API_ORIGIN = process.env['API_ORIGIN'] ?? 'http://127.0.0.1:8080';

export default defineConfig({
	plugins: [react()],
	resolve: { tsconfigPaths: true },
	server: { proxy: { '/api': API_ORIGIN } },
	test: { environment: 'jsdom', setupFiles: ['./src/setupTests.ts'] }
});
