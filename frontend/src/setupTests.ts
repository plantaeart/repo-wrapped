import '@testing-library/jest-dom/vitest';
import { cleanup } from '@testing-library/react';
import { afterEach, beforeEach } from 'vitest';
import { polyfillDialog } from '@/test_support/polyfillDialog';
import { stubMatchMedia } from '@/test_support/stubMatchMedia';

polyfillDialog();

// jsdom has no canvas: without WebGL the story paints plain gradients, as it does for a browser without it.
HTMLCanvasElement.prototype.getContext = () => null;

beforeEach(() => stubMatchMedia(false));
afterEach(cleanup);
