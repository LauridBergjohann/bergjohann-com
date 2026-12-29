import { describe, it, expect } from 'vitest';
import { Euler, Vector3, Matrix4 } from 'three';
import { approachHandle, cubRig, cubProjection, intersect, type CubView } from './cubPose.js';

describe('Carbon Cub work plane', () => {
	it('keeps the airframe fixed and projects its axes and floats through the moving eye', () => {
		const neutral: CubView['eye'] = [-0.8, -0.52, 3.8];
		const base = cubProjection({ eye: neutral, neutral });
		const eye: CubView['eye'] = [-1.23, -0.4, 3.65];
		const moved = cubProjection({ eye, neutral });
		expect(moved.hit).not.toEqual(base.hit);
		expect(moved.axes).not.toEqual(base.axes);
		expect(moved.shadow).toEqual(base.shadow);
		const pose = cubRig(neutral);
		const heading = new Vector3(...approachHandle).negate().normalize();
		const [x, y, z] = eye,
			near = 0.01;
		const frustum = new Matrix4().makePerspective(
			((-0.5 - x) * near) / z,
			((0.5 - x) * near) / z,
			((0.3125 - y) * near) / z,
			((-0.3125 - y) * near) / z,
			near,
			50
		);
		for (const v of [
			[1, 0, 0],
			[0, 1, 0],
			[0, 0, 1],
			[-1.054, -1.52, 2],
			[1.054, -1.52, -2]
		] as const) {
			const model = new Vector3(...v)
				.applyEuler(new Euler(-Math.asin(heading.y), Math.atan2(heading.x, heading.z), 0, 'YXZ'))
				.applyEuler(new Euler(pose.pitch, pose.yaw, 0, 'YXZ'))
				.multiplyScalar(pose.scale)
				.add(new Vector3(...pose.origin));
			const local = moved.local([...v]);
			expect(new Vector3(...local).distanceTo(model)).toBeLessThan(1e-8);
			const pixel = model.sub(new Vector3(...eye)).applyMatrix4(frustum);
			const [u, t] = intersect(local, eye);
			expect(u).toBeCloseTo(pixel.x * 0.5, 6);
			expect(t).toBeCloseTo(pixel.y * 0.3125, 6);
		}
	});
});
