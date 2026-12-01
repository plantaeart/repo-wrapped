import { HeroPills } from '@/features/home/components/HeroPills';
import { HeroTitle } from '@/features/home/components/HeroTitle';
import styles from '@/features/home/components/HomePage.module.css';
import { RepoSearchBar } from '@/features/home/components/RepoSearchBar';
import { GitGraphBackground } from '@/shared/ui/GitGraphBackground';

export function HomePage() {
	return (
		<main className={styles.page}>
			<GitGraphBackground />
			<div className={styles.frame}>
				<div className={styles.hero}>
					<HeroTitle />
					<HeroPills />
				</div>
				<RepoSearchBar />
			</div>
		</main>
	);
}
