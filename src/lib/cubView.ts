import {
	CubicBezierCurve3,
	DirectionalLight,
	Group,
	HemisphereLight,
	PCFShadowMap,
	PerspectiveCamera,
	Scene,
	Vector3,
	WebGLRenderer
} from 'three';
import { carbonCub } from './carbonCub.js';
import { approachHandle, bufferSpan, cubRig, intersect, preview, type CubView } from './cubPose.js';

const approach = new CubicBezierCurve3(
	new Vector3(18, 1.65, -38),
	new Vector3(11, -1.3, -22),
	new Vector3(...approachHandle),
	new Vector3()
);
const climb = new CubicBezierCurve3(
	new Vector3(),
	new Vector3(...approachHandle).multiplyScalar(-0.85),
	// Clear the upper edge even when a phone is tilted towards the wing.
	new Vector3(-10, 4.7, 7),
	new Vector3(-18, 10.6, 10)
);

export function cubView(canvas: HTMLCanvasElement | OffscreenCanvas) {
	const renderer = new WebGLRenderer({
		canvas,
		alpha: true,
		antialias: true,
		preserveDrawingBuffer: typeof HTMLCanvasElement !== 'undefined'
	});
	const scene = new Scene();
	const camera = new PerspectiveCamera();
	const rig = new Group();
	const { aircraft, propeller, dispose } = carbonCub();
	const sun = new DirectionalLight(0xfff4e3, 2.26);
	sun.position.set(4.5, 8, 3);
	sun.castShadow = true;
	Object.assign(sun.shadow.camera, {
		left: -0.87,
		right: 0.87,
		bottom: -0.87,
		top: 0.87,
		near: 0.05,
		far: 3
	});
	sun.shadow.camera.updateProjectionMatrix();
	sun.shadow.mapSize.set(1024, 1024);
	sun.shadow.normalBias = 0.002;
	sun.shadow.bias = -0.00025;
	renderer.shadowMap.enabled = true;
	renderer.shadowMap.type = PCFShadowMap;
	renderer.shadowMap.autoUpdate = false;
	let shadowPose: CubView['neutral'] | undefined;
	// Cache the shadow in aircraft space. A change of viewing angle
	// only changes the eye and reuses the same light-space depth map.
	aircraft.add(sun, sun.target);
	const rim = new DirectionalLight(0xe0f0ff, 1.65);
	rim.position.set(-3, 4, -5);
	rig.add(aircraft, rim);
	scene.add(rig, new HemisphereLight(0xf6fbff, 0xffead9, 1.36));
	return {
		resize(width: number) {
			renderer.setSize(width, (width * 5) / 8, false);
		},
		draw(progress: number, departing = false, { eye, neutral }: CubView = preview) {
			const pose = cubRig(neutral);
			rig.rotation.set(pose.pitch, pose.yaw, 0, 'YXZ');
			rig.position.set(...pose.origin);
			rig.scale.setScalar(pose.scale);
			const curve = departing ? climb : approach;
			const heading = curve.getTangent(progress);
			aircraft.position.copy(curve.getPoint(progress));
			aircraft.rotation.set(
				-Math.asin(heading.y),
				Math.atan2(heading.x, heading.z),
				departing ? 0.16 * Math.sin(Math.PI * progress) : -0.105 * Math.sin(Math.PI * progress),
				'YXZ'
			);
			propeller.rotation.z = Math.PI * (progress * 5 + 0.13);
			// Crop around the projected flight centre without moving the observer.
			const center = rig.localToWorld(aircraft.position.clone());
			const [u, v] = intersect(center.toArray(), eye);
			const [x, y, z] = eye,
				near = 0.01,
				half = bufferSpan / 2,
				height = (half * 5) / 8;
			camera.position.set(x, y, z);
			camera.projectionMatrix.makePerspective(
				((u - half - x) * near) / z,
				((u + half - x) * near) / z,
				((v + height - y) * near) / z,
				((v - height - y) * near) / z,
				near,
				50
			);
			camera.projectionMatrixInverse.copy(camera.projectionMatrix).invert();
			if (progress < 1 || departing || neutral.some((v, i) => v !== shadowPose?.[i])) {
				renderer.shadowMap.needsUpdate = true;
				shadowPose = !departing && progress === 1 ? neutral : undefined;
			}
			renderer.render(scene, camera);
			return `translate(${(u * 50) / half}%,${(-v * 50) / height}%)`;
		},
		dispose() {
			dispose();
			sun.shadow.dispose();
			renderer.dispose();
		}
	};
}
