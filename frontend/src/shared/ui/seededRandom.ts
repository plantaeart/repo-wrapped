const MODULUS = 2147483647;
const MULTIPLIER = 16807;

/** A deterministic generator of numbers in [0, 1) (Lehmer, "minimal standard"). */
export function seededRandom(seed: number): () => number {
	let state = (Math.abs(Math.trunc(seed)) % (MODULUS - 1)) + 1;
	return () => {
		state = (state * MULTIPLIER) % MODULUS;
		return (state - 1) / (MODULUS - 1);
	};
}
