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

// World-space approach, in metres relative to the final display pose.
// The aircraft starts to the right, descending, then turns toward us.
const approach = new CubicBezierCurve3(
	new Vector3(24, 1.65, -16),
	new Vector3(12, -0.3, -12.53),
	new Vector3(4.5, -0.18, -4.7),
	new Vector3(0, 0, 0)
);

export function cubView(canvas: HTMLCanvasElement) {
	const renderer = new WebGLRenderer({
		canvas,
		alpha: true,
		antialias: true,
		preserveDrawingBuffer: true
	});
	const scene = new Scene();
	const camera = new PerspectiveCamera(24.8, canvas.width / canvas.height, 0.1, 70);
	camera.position.set(0, 4.65, 16);
	camera.lookAt(0, 0, 0);
	camera.updateMatrixWorld();
	const { aircraft, propeller, dispose } = carbonCub();
	const sun = new DirectionalLight(0xfff1de, 2.45);
	sun.position.set(-5, 7, 4);
	const rim = new DirectionalLight(0xc9eaff, 2);
	rim.position.set(2, 4, -5);
	scene.add(aircraft, sun, rim, new HemisphereLight(0xf6fbff, 0xb9ccea, 1.68));
	return {
		draw(progress: number, x: number, y: number) {
			// Project the moving centre onto the card. Only the small, transparent
			// window around that point needs a drawing buffer.
			const center = approach.getPoint(progress);
			const heading = approach.getTangent(progress);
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
				-Math.asin(heading.y) - y * 0.115,
				Math.atan2(heading.x, heading.z) + x * 0.19,
				-0.27 * Math.sin(Math.PI * progress) + x * 0.065,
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
