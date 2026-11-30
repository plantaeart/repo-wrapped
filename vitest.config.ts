import { defineConfig } from 'vitest/config';

export default defineConfig({ test: { include: ['.agents/skills/*/scripts/**/*.spec.ts'] } });
