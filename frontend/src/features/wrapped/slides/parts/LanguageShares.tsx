import { languageRows } from '@/features/wrapped/slides/languageRows';
import { HeroNumber } from '@/features/wrapped/slides/parts/HeroNumber';
import styles from '@/features/wrapped/slides/parts/LanguageShares.module.css';
import { Role } from '@/shared/constants/htmlAttributes';
import { formatNumber } from '@/shared/format/formatNumber';
import { useTranslate } from '@/shared/i18n/useTranslate';
import { joinTokens } from '@/shared/ui/base/joinTokens';
import { CSS_INDEX, cssVariable } from '@/shared/ui/cssVariable';

const FULL = 100;

/**
 * The language shares of a repository: the top language as a hero percentage, then one ranked row each with a
 * swatch matching its blob, a meter filled to its share and the percentage; `other` last and muted.
 */
export function LanguageShares({
	languages
}: {
	languages: ReadonlyArray<{ name: string; percent: number }>;
}) {
	const t = useTranslate();
	const rows = languageRows(languages);
	const top = rows.find((row) => !row.other) ?? rows[0];
	const label = (name: string, other: boolean) => (other ? t('slides.languages.other') : name);
	return (
		<div className={styles.shares}>
			{top && (
				<HeroNumber
					value={Math.round(top.percent)}
					unit={t('slides.languages.top', { name: label(top.name, top.other) })}
				/>
			)}
			<ul className={styles.rows}>
				{rows.map((row, index) => (
					<li
						key={row.name}
						className={joinTokens(styles.row, row.other && styles.muted)}
						style={cssVariable(CSS_INDEX, index)}
					>
						<span className={styles.swatch} style={{ background: row.color }} aria-hidden />
						<span className={styles.name}>{label(row.name, row.other)}</span>
						<span
							className={styles.meter}
							role={Role.METER}
							aria-label={label(row.name, row.other)}
							aria-valuemin={0}
							aria-valuemax={FULL}
							aria-valuenow={Math.round(row.percent)}
						>
							<span
								className={styles.fill}
								style={{ background: row.color, transform: `scaleX(${row.fraction})` }}
							/>
						</span>
						<span className={styles.percent}>
							{t('slides.percent', { value: formatNumber(row.percent) })}
						</span>
					</li>
				))}
			</ul>
		</div>
	);
}
