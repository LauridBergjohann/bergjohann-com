// The warm pendants never illuminate the vehicle bay. Evaluate their diffuse
// contribution once, in room coordinates, with the original cone and falloff.
import { Color, PlaneGeometry, Vector3 } from 'three';
import { createRequire } from 'node:module';
import { resolve } from 'node:path';
import { add } from '../model-making/geometry.mjs';

const sharp = createRequire(resolve('package.json'))('sharp');
const tint = new Color('#ffca85').toArray();
const clamp = (x) => Math.min(1, Math.max(0, x));

function incident({ position, tilt = 0, angle, intensity }) {
	const source = new Vector3(...position).multiplyScalar(0.001);
	const axis = new Vector3(0, Math.cos(tilt), Math.sin(tilt));
	const outer = Math.cos(angle),
		span = Math.cos(angle * 0.45) - outer;
	const delta = new Vector3();
	return (p, n) => {
		delta.subVectors(source, p);
		if (delta.y <= 0) return 0;
		const square = delta.lengthSq();
		delta.normalize();
		const t = clamp((delta.dot(axis) - outer) / span);
		return (
			(intensity * t * t * (3 - 2 * t) * Math.max(0, n.dot(delta))) /
			(Math.PI * Math.max(0.04, square))
		);
	};
}

// The stage owns the textured floor. Use a single transparent batch of local
// light pools so the room can still resize in portrait without moving the slab.
export function pools(spots, cool = false) {
	const extent = cool ? 6600 : 4400;
	const up = new Vector3(0, 1, 0),
		p = new Vector3();
	for (const spot of spots) {
		const [x, , z] = spot.position;
		const light = incident(spot);
		const patch = new PlaneGeometry(extent, extent, 24, 24)
			.rotateX(-Math.PI / 2)
			.translate(x, 1, z);
		add(patch, 0, 'pool');
		const { color, position } = patch.attributes;
		for (let i = 0; i < position.count; i++) {
			p.fromBufferAttribute(position, i).multiplyScalar(0.001);
			const exposure = light(p, up) * 0.041;
			if (cool) color.setXYZW(i, 0.33, 0.41, 0.54, Math.min(0.2, exposure));
			else color.setXYZW(i, 0.92, 0.62, 0.34, Math.min(0.5, exposure));
		}
	}
}

// Each row of the tiny lookup texture represents one paint colour. Interpolate
// irradiance along that row, keeping the base PBR surface and its moving glints.
export function bakePendants(spots) {
	const lamps = spots.map(incident);
	return async (doc) => {
		const p = new Vector3(),
			n = new Vector3();
		const root = doc.getRoot();
		for (const mesh of root.listMeshes())
			for (const primitive of mesh.listPrimitives()) {
				const mat = primitive.getMaterial(),
					key = mat.getName();
				if (['lamp', 'light', 'haze', 'contact', 'pool'].includes(key)) continue;
				const positions = primitive.getAttribute('POSITION'),
					normals = primitive.getAttribute('NORMAL'),
					colors = primitive.getAttribute('COLOR_0');
				const uv = new Float32Array(2 * positions.getCount());
				const palette = new Map();
				let active = false;
				for (let i = 0; i < positions.getCount(); i++) {
					p.fromArray(positions.getElement(i, []));
					n.fromArray(normals.getElement(i, []));
					let energy = 0;
					for (const lamp of lamps) energy += lamp(p, n);
					// The steel worktop shades the back wall and the lower cabinets.
					if (p.y < 0.92 && p.x > 2.42 && p.x < 5.52 && p.z < -9.48) energy *= 0.1;
					if (energy > 0) active = true;
					const rgb =
						key === 'masonry'
							? [0.052, 0.049, 0.044]
							: key === 'pegboard'
								? [0.099, 0.089, 0.055]
								: colors.getElement(i, []);
					const id = rgb.join(',');
					if (!palette.has(id)) palette.set(id, { row: palette.size + 1, rgb });
					uv[2 * i] = Math.sqrt(clamp(energy / 22));
					uv[2 * i + 1] = palette.get(id).row;
				}
				if (!active) continue;
				const width = 64,
					height = 1 + palette.size;
				const data = Buffer.alloc(width * height * 3);
				for (const { row, rgb } of palette.values())
					for (let i = 0; i < width; i++) {
						const power = 22 * (i / (width - 1)) ** 2;
						const c = new Color(...rgb)
							.multiplyScalar(0.21)
							.addScalar(key === 'rubber' || key === 'enamel' ? 0.019 : 0.004)
							.multiplyScalar(power);
						c.multiply(new Color(...tint))
							.convertLinearToSRGB()
							.toArray()
							.forEach((v, k) => (data[3 * (row * width + i) + k] = Math.round(255 * clamp(v))));
					}
				for (let i = 0; i < uv.length; i += 2) {
					uv[i] = (uv[i] * (width - 1) + 0.5) / width;
					uv[i + 1] = (uv[i + 1] + 0.5) / height;
				}
				const bytes = await sharp(data, { raw: { width, height, channels: 3 } })
					.png()
					.toBuffer();
				const map = doc
					.createTexture(key + '-pendants')
					.setImage(bytes)
					.setMimeType('image/png');
				const channel = primitive.getAttribute('TEXCOORD_0') ? 1 : 0;
				primitive.setAttribute(
					'TEXCOORD_' + channel,
					doc.createAccessor().setBuffer(root.listBuffers()[0]).setType('VEC2').setArray(uv)
				);
				mat.setEmissiveTexture(map).setEmissiveFactor([1, 1, 1]);
				mat.getEmissiveTextureInfo().setTexCoord(channel).setMinFilter(9729).setMagFilter(9729);
			}
	};
}
