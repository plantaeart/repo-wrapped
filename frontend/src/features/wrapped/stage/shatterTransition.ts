import { Container, Rectangle, Sprite, Texture } from 'pixi.js';
import { easeOut } from '@/features/wrapped/slides/easeOut';
import { fadeTransition } from '@/features/wrapped/stage/fadeTransition';
import { retire } from '@/features/wrapped/stage/retire';
import type { Transition } from '@/features/wrapped/stage/transition';
import type { TransitionContext } from '@/features/wrapped/stage/transitionContext';
import { seededRandom } from '@/shared/ui/seededRandom';

const COLUMNS = 9;
const ROWS = 6;
const SEED = 4242;
const HALF = 0.5;
const DOUBLE = 2;
const SPREAD_X = 0.35;
const FALL_Y = 0.9;
const LIFT_Y = 0.25;
const SPIN = 3;
const SHRINK = 0.4;

/** The old scene is photographed, cut into tiles, and the tiles fly off and fall away over the new scene. */
export function shatterTransition(context: TransitionContext): Transition {
	const { stage, old, width, height, snapshot } = context;
	if (!old) return fadeTransition(context);
	const picture = snapshot(old);
	retire(old);
	const random = seededRandom(SEED);
	const tileWidth = width / COLUMNS;
	const tileHeight = height / ROWS;
	const tiles = new Container();
	stage.addChild(tiles);
	const pieces = Array.from({ length: COLUMNS * ROWS }, (_, index) => {
		const column = index % COLUMNS;
		const row = Math.floor(index / COLUMNS);
		const sprite = new Sprite(
			new Texture({
				source: picture.source,
				frame: new Rectangle(column * tileWidth, row * tileHeight, tileWidth, tileHeight)
			})
		);
		sprite.anchor.set(HALF);
		const home = { x: (column + HALF) * tileWidth, y: (row + HALF) * tileHeight };
		sprite.position.set(home.x, home.y);
		tiles.addChild(sprite);
		return {
			sprite,
			home,
			dx: (random() - HALF) * DOUBLE * SPREAD_X * width,
			dy: (random() * FALL_Y + LIFT_Y) * height,
			spin: (random() - HALF) * DOUBLE * SPIN
		};
	});
	return {
		update: (progress) => {
			const eased = easeOut(progress);
			for (const { sprite, home, dx, dy, spin } of pieces) {
				sprite.position.set(home.x + dx * eased, home.y + dy * progress * progress);
				sprite.rotation = spin * eased;
				sprite.scale.set(1 - SHRINK * eased);
				sprite.alpha = 1 - progress * progress;
			}
		},
		finish: () => {
			tiles.destroy({ children: true });
		}
	};
}
