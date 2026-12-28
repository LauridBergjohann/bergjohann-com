import { describe, it, expect } from 'vitest';
import { PerspectiveCamera, Vector3 } from 'three';
import {
	cameraHeight,
	cameraDistance,
	fieldOfView,
	approachHandle,
	projectPoint
} from './cubPose.js';

describe('Carbon Cub work plane', () => {
	it('projects both floats and all axes through the aircraft camera', () => {
		const camera = new PerspectiveCamera(fieldOfView, 8 / 5, 0.1, 120);
		camera.position.set(0, cameraHeight, cameraDistance);
		camera.lookAt(0, 0, 0);
		camera.updateMatrixWorld();
		const heading = new Vector3(...approachHandle).negate().normalize();
		for (const vector of [
			[1, 0, 0],
			[0, 1, 0],
			[0, 0, 1],
			[-1.054, -1.52, 2],
			[1.054, -1.52, -2]
		] as const) {
			const observed = new Vector3(...vector)
				.applyAxisAngle(new Vector3(1, 0, 0), -Math.asin(heading.y))
				.applyAxisAngle(new Vector3(0, 1, 0), Math.atan2(heading.x, heading.z))
				.project(camera);
			const [x, y, z] = vector;
			const projected = projectPoint(x, y, z);
			expect(projected[0]).toBeCloseTo((1 + observed.x) * 200, 6);
			expect(projected[1]).toBeCloseTo((1 - observed.y) * 125, 6);
		}
	});
});
