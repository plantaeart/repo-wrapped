import { CSS_INDEX, cssVariable } from '@/shared/ui/cssVariable';
import styles from '@/features/home/components/RepoName.module.css';
import { useTranslate } from '@/shared/i18n/useTranslate';
import visuallyHidden from '@/shared/ui/visuallyHidden.module.css';
import { joinTokens } from '@/shared/ui/base/joinTokens';
import { useReducedMotion } from '@/shared/ui/useReducedMotion';

/** `owner/name` as one readable text; the letters drawn on top appear one by one with a frost effect. */
export function RepoName({
	owner,
	name,
	large = false
}: {
	owner: string;
	name: string;
	large?: boolean;
}) {
	const t = useTranslate();
	const reduced = useReducedMotion();
	const letters = (text: string, offset: number, className?: string) =>
		[...text].map((letter, index) => (
			<span
				key={index}
				className={joinTokens(styles.letter, className)}
				style={cssVariable(CSS_INDEX, offset + index)}
				data-animated={reduced ? undefined : ''}
			>
				{letter}
			</span>
		));
	const separator = t('home.repoSeparator');
	return (
		<span>
			<span className={visuallyHidden.hidden}>{t('home.repoName', { owner, name })}</span>
			<span className={joinTokens(styles.name, large && styles.large)} aria-hidden>
				{letters(owner, 0, styles.owner)}
				{letters(separator, owner.length, styles.owner)}
				{letters(name, owner.length + separator.length)}
			</span>
		</span>
	);
}
