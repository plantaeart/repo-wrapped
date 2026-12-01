import { Container, Texture } from 'pixi.js';
import { describe, expect, it } from 'vitest';
import { createTransition } from '@/features/wrapped/stage/createTransition';
import { SlideTransition } from '@/features/wrapped/stage/slideTransition';

const WIDTH = 800;
const HEIGHT = 450;

describe('createTransition', () => {
	it.each(Object.values(SlideTransition))(
		'T-RW-WEB-113 %s leaves only the new scene, fully visible and unmasked',
		(kind) => {
			const stage = new Container();
			const old = new Container();
			const next = new Container();
			stage.addChild(old, next);
			const transition = createTransition(kind, {
				stage,
				next,
				old,
				width: WIDTH,
				height: HEIGHT,
				snapshot: () => Texture.EMPTY
			});
			for (const progress of [0, 0.3, 0.7, 1]) transition.update(progress);
			transition.finish();
			expect(stage.children).toEqual([next]);
			expect(next.mask).toBeFalsy();
			expect(next.alpha).toBe(1);
			expect(next.scale.x).toBe(1);
			expect(old.destroyed).toBe(true);
		}
	);

	it('fades the very first scene in whatever its transition', () => {
		const stage = new Container();
		const next = new Container();
		stage.addChild(next);
		const transition = createTransition(SlideTransition.SHATTER, {
			stage,
			next,
			old: undefined,
			width: WIDTH,
			height: HEIGHT,
			snapshot: () => Texture.EMPTY
		});
		transition.update(0);
		expect(next.alpha).toBe(0);
		transition.finish();
		expect(next.alpha).toBe(1);
	});
});
