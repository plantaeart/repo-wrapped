import '@testing-library/jest-dom/vitest';
import { cleanup } from '@testing-library/react';
import { afterEach, beforeEach } from 'vitest';
import { polyfillDialog } from '@/test_support/polyfillDialog';
import { stubMatchMedia } from '@/test_support/stubMatchMedia';

polyfillDialog();

beforeEach(() => stubMatchMedia(false));
afterEach(cleanup);
