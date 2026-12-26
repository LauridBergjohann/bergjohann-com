import * as T from 'three';
import { readFile } from 'node:fs/promises';
import { add, texture, box, rod, at, save, pi } from '../model-making/geometry.mjs';
import { badge } from '../workshop/graphics.mjs';
import { site, sharp, tools } from './assets.mjs';
const directory = new URL('../../static/assets/home/', import.meta.url);
const { TextureInfo } = tools('@gltf-transform/core');
const oak = '#44362c',
	mat = '#e8dac3';
for (const [id, photo] of [
	['sailing', 'sailing'],
	['cycling', 'cycling-courier'],
	['aviation', 'aviation-helicopter']
]) {
	const source = await readFile(site + 'images/hobbies/' + photo + '.webp');
	// Use the original prints at native resolution. A separate diffuse pass
	// lets the surrounding light reach the trees behind the helicopter.
	texture(id, source, 'image/webp');
	const forest = id === 'aviation';
	const cols = forest ? 96 : 1,
		rows = forest ? 54 : 1;
	const ink = forest
		? await sharp(source)
				.resize(cols + 1, rows + 1)
				.removeAlpha()
				.raw()
				.toBuffer()
		: null;
	at([0, 0, 0], [-pi / 2, 0, 0], () => {
		box([0, 0, -12], [560, 350, 18], oak, 3);
		// Inset paper mount with a narrow shadow under the raised frame.
		box([0, 0, -0.5], [547, 337, 8], mat, 1);
		const mount = new T.PlaneGeometry(538, 328, 52, 32).translate(0, 0, 4.4);
		add(mount, mat, 'wood');
		const color = mount.attributes.color;
		for (let i = 0; i < color.count; i++) {
			const p = mount.attributes.position;
			const inset = Math.min(269 - Math.abs(p.getX(i)), 164 - Math.abs(p.getZ(i)));
			const shadow = 1 - 0.48 * Math.exp(-inset / 9);
			color.setXYZ(i, color.getX(i) * shadow, color.getY(i) * shadow, color.getZ(i) * shadow);
		}
		for (const side of [-1, 1]) {
			box([side * 274, 0, 3], [12, 350, 21], oak, 1);
			box([0, side * 169, 3], [536, 12, 21], oak, 1);
		}
		box([0, 0, 4.6], [487, 275, 1], '#9c8c78');
		// Separate the print from the surrounding mount.
		const print = new T.PlaneGeometry(484, 272.25, cols, rows).translate(0, 0, 5.5);
		add(print, '#ffffff', id);
		const { uv, color: paper } = print.attributes;
		for (let i = 0; i < uv.count; i++) {
			uv.setY(i, 1 - uv.getY(i));
			let fill = 0;
			if (ink) {
				const [r, g, b] = [ink[3 * i], ink[3 * i + 1], ink[3 * i + 2]];
				const { smoothstep } = T.MathUtils;
				fill = smoothstep(g - r, 0, 13) * smoothstep(g - b, -4, 12) * (1 - smoothstep(g, 78, 140));
			}
			paper.setXYZ(i, 0.036 * fill, 0.11 * fill, 0.032 * fill);
		}
	});
	await save(id, directory, {
		emissive: { [id]: [0.83, 0.83, 0.83] },
		paper: { [id]: 0.035 },
		bake(doc) {
			const material = doc
				.getRoot()
				.listMaterials()
				.find((m) => m.getName() === id);
			material.setBaseColorTexture(null);
			material.getEmissiveTextureInfo().setMinFilter(TextureInfo.MinFilter.LINEAR_MIPMAP_NEAREST);
		}
	});
}
// At this grazing angle, isotropic mipmaps erase the lettering across the cover.
texture(
	'cover',
	await readFile(site + 'images/publications/pages/ix-2013-08-leap-motion/cover.webp'),
	'image/webp',
	TextureInfo.MinFilter.LINEAR
);
box([0, 3.8, 0], [209, 7, 296], '#f4f1eb', 1);
box([0, 0.4, 0], [210, 0.8, 297], '#173859');
box([-104, 4, 0], [2, 8, 297], '#37537a', 0.6);
badge('cover', 210, 297, (x, y) => [x, 8, -y]);
await save('ix', directory, { paper: { cover: 0.24 } });

function brick(x, y, z, turn, cols, color) {
	at([x, y, z], [0, turn, 0], () => {
		box([0, 4.8, 0], [cols * 8 - 0.14, 9.6, 15.86], color, 0.32, 'enamel');
		for (let i = 0; i < cols; i++)
			for (const dz of [-4, 4]) {
				const dx = i * 8 - (cols - 1) * 4;
				rod([dx, 9.6, dz], [dx, 11.4, dz], 2.42, color, 'enamel', 20);
			}
	});
}
brick(-12, 0, 4, 0.34, 4, '#e0181d');
brick(-12, 9.6, 4, 0.34, 4, '#ffb700');
brick(-12, 19.2, 4, 0.34, 2, '#11865d');
brick(22, 0, -9, -0.62, 4, '#145bb3');
brick(23, 0, 15, 0.11, 2, '#ffb700');
brick(-40, 0, -19, -0.32, 2, '#fef3e7');
brick(-32, 0, 26, -0.46, 3, '#2865ab');
brick(36, 0, -29, 0.29, 2, '#cb3021');
await save('bricks', directory);

// The purchased controller has its own import step in dualsense.mjs.
