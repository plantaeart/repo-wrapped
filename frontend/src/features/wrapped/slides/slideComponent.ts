import type { ReactNode } from 'react';
import type { Highlight } from '@/shared/api/highlight';

export type SlideComponent = (props: { slide: Highlight }) => ReactNode;
