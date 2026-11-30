import type { ReactNode } from 'react';
import type { SlideKind } from '@/features/wrapped/slides/slideKind';

export type Slide = { kind: SlideKind; node: ReactNode };
