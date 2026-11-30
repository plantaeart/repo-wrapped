import styles from '@/features/wrapped/slides/SlideText.module.css';
import { useCountUp } from '@/features/wrapped/slides/useCountUp';
import { formatNumber } from '@/shared/format/formatNumber';

/** The slide's headline figure, counting up. */
export function BigNumber({ value }: { value: number }) {
	return <p className={styles.big}>{formatNumber(useCountUp(value))}</p>;
}
