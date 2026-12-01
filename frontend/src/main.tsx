import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import '@/shared/ui/theme/colors.css';
import '@/shared/ui/theme/typography.css';
import '@/shared/ui/tokens.css';
import { App } from '@/App';

const ROOT_ID = 'root';

const container = document.getElementById(ROOT_ID);
if (!container) throw new Error(`#${ROOT_ID} is missing from index.html`);

createRoot(container).render(
	<StrictMode>
		<App />
	</StrictMode>
);
