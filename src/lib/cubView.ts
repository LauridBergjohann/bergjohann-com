import {
	CubicBezierCurve3,
	DirectionalLight,
	HemisphereLight,
	PerspectiveCamera,
	Scene,
	Vector3,
	WebGLRenderer
} from 'three';
import { carbonCub } from './carbonCub.js';

import { cameraHeight, cameraDistance, fieldOfView, approachHandle } from './cubPose.js';

// World-space curves in metres. The arrival tangent, resting pose and
// initial heading of the climb match, including the shallow pitch.
const approach = new CubicBezierCurve3(
	new Vector3(52, 0, -58),
	new Vector3(14, -3, -35),
	new Vector3(...approachHandle),
	new Vector3()
);
const climb = new CubicBezierCurve3(
	new Vector3(),
	new Vector3(...approachHandle).multiplyScalar(-0.62),
	new Vector3(-5, 5, 4.7),
	new Vector3(-7.5, 14, 6)
);

export function cubView(canvas: HTMLCanvasElement | OffscreenCanvas) {
	const renderer = new WebGLRenderer({
		canvas,
		alpha: true,
		antialias: true,
		preserveDrawingBuffer: typeof HTMLCanvasElement !== 'undefined'
	});
	const scene = new Scene();
	const camera = new PerspectiveCamera(fieldOfView, canvas.width / canvas.height, 0.1, 120);
	camera.position.set(0, cameraHeight, cameraDistance);
	camera.lookAt(0, 0, 0);
	camera.updateMatrixWorld();
	const { aircraft, propeller, dispose } = carbonCub();
	const sun = new DirectionalLight(0xfff1de, 2.45);
	sun.position.set(-5, 7, 4);
	const rim = new DirectionalLight(0xc9eaff, 2);
	rim.position.set(2, 4, -5);
	scene.add(aircraft, sun, rim, new HemisphereLight(0xf6fbff, 0xb9ccea, 1.68));
	return {
		resize(width: number) {
			renderer.setSize(width, (width * 5) / 8, false);
		},
		draw(progress: number, departing = false) {
			// Project the moving centre onto the card. Only the small, transparent
			// window around that point needs a drawing buffer.
			const curve = departing ? climb : approach;
			const center = curve.getPoint(progress);
			const heading = curve.getTangent(progress);
			aircraft.position.copy(center);
			camera.clearViewOffset();
			center.project(camera);
			const { width, height } = canvas;
			camera.setViewOffset(
				width,
				height,
				(center.x * width) / 2,
				(-center.y * height) / 2,
				width,
				height
			);
			aircraft.rotation.set(
				-Math.asin(heading.y),
				Math.atan2(heading.x, heading.z),
				departing ? 0.32 * Math.sin(Math.PI * progress) : -0.26 * Math.sin(Math.PI * 2 * progress),
				'YXZ'
			);
			propeller.rotation.z = Math.PI * (progress * 5 + 0.13);
			renderer.render(scene, camera);
			return `translate(${center.x * 50}%,${-center.y * 50}%)`;
		},
		dispose() {
			dispose();
			renderer.dispose();
		}
	};
}
