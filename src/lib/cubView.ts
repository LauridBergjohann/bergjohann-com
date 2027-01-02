import {
	DirectionalLight,
	Group,
	HemisphereLight,
	PCFShadowMap,
	PerspectiveCamera,
	Scene,
	WebGLRenderer
} from 'three';
import {
	compositionPath,
	type CompositionPath
} from '@spatial-elements/core/spatial-element/composition';
import { carbonCub } from './carbonCub.js';
import { approachHandle, bufferSpan, cubRig, intersect, preview, type CubView } from './cubPose.js';

// Both curves meet the same heading used by the hit area and shadow.
const handle = (length: number) => {
	const [x, y, z] = approachHandle;
	return [x * length, y * length, z * length] as const;
};
const approach: CompositionPath = [[8, 0.5, -5.7], [5.3, 0.1, -4.1], handle(0.48), [0, 0, 0]];
const climb: CompositionPath = [[0, 0, 0], handle(-0.16), [-2.3, 1.3, -1], [-4.8, 3.8, -3.6]];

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
			const {
				position,
				tangent: [dx, dy, dz]
			} = compositionPath(curve, progress);
			aircraft.position.set(...position);
			aircraft.rotation.set(
				Math.atan2(-dy, Math.hypot(dx, dz)),
				Math.atan2(dx, dz),
				(departing ? 0.04 : -0.035) * Math.sin(Math.PI * progress),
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
