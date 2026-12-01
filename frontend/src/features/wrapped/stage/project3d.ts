import type { Camera } from '@/features/wrapped/stage/camera';
import type { Point3 } from '@/features/wrapped/stage/point3';
import type { Projected } from '@/features/wrapped/stage/projected';

/**
 * Rotates a point by the camera yaw (around y) then pitch (around x), and divides by its depth:
 * nearer points get a larger `scale` and move away from the center faster.
 */
export function project3d(point: Point3, camera: Camera): Projected {
	const cosYaw = Math.cos(camera.yaw);
	const sinYaw = Math.sin(camera.yaw);
	const cosPitch = Math.cos(camera.pitch);
	const sinPitch = Math.sin(camera.pitch);
	const x1 = point.x * cosYaw + point.z * sinYaw;
	const z1 = -point.x * sinYaw + point.z * cosYaw;
	const y2 = point.y * cosPitch - z1 * sinPitch;
	const z2 = point.y * sinPitch + z1 * cosPitch;
	const scale = camera.focal / (camera.focal + camera.distance - z2);
	return { x: x1 * scale, y: y2 * scale, scale };
}
