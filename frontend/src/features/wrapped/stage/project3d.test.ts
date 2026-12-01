import { describe, expect, it } from 'vitest';
import type { Camera } from '@/features/wrapped/stage/camera';
import { project3d } from '@/features/wrapped/stage/project3d';

const camera: Camera = { yaw: 0.4, pitch: 0.3, distance: 600, focal: 500 };

describe('project3d', () => {
	it('T-RW-WEB-115 is repeatable and gives a nearer point a larger scale', () => {
		const near = { x: 50, y: 20, z: 100 };
		const far = { x: 50, y: 20, z: -100 };
		expect(project3d(near, camera)).toEqual(project3d(near, camera));
		expect(project3d(near, camera).scale).toBeGreaterThan(project3d(far, camera).scale);
	});
});
