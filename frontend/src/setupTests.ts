import '@testing-library/jest-dom/vitest';
import { cleanup } from '@testing-library/react';
import { afterEach, beforeEach } from 'vitest';
import { stubMatchMedia } from '@/test_support/stubMatchMedia';

beforeEach(() => stubMatchMedia(false));
afterEach(cleanup);
