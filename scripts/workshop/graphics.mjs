import * as T from 'three';
import { createRequire } from 'node:module';
import { resolve } from 'node:path';
import { texture, add } from '../model-making/geometry.mjs';
const sharp = createRequire(resolve('package.json'))('sharp');

function artwork(w, h, body) {
	const svg =
		'<svg xmlns="http://www.w3.org/2000/svg" width="' +
		w +
		'" height="' +
		h +
		'" font-family="Arial" font-weight="bold">' +
		body +
		'</svg>';
	return sharp(Buffer.from(svg));
}
// The supplied photographs remain intact. Encode for glTF and select lens
// regions with UV coordinates on the original corner meshes.
export async function photograph(key, source) {
	texture(
		key,
		await sharp(source).jpeg({ quality: 94, chromaSubsampling: '4:4:4' }).toBuffer(),
		'image/jpeg'
	);
}
export async function graphic(key, w, h, body) {
	texture(key, await artwork(w, h, body).png().toBuffer());
}
// The continuous backing needs no alpha mask. Preserve the small holes exactly.
export async function opaqueGraphic(key, w, h, body) {
	texture(
		key,
		await artwork(w, h, body).removeAlpha().webp({ lossless: true }).toBuffer(),
		'image/webp'
	);
}
// Subdivision allows lettering to follow the curved fibreglass.
export function badge(key, w, h, warp = (x, y) => [x, y, 0]) {
	const g = new T.PlaneGeometry(w, h, 24, 4),
		p = g.attributes.position;
	for (let i = 0; i < p.count; i++) {
		p.setXYZ(i, ...warp(p.getX(i), p.getY(i)));
		g.attributes.uv.setY(i, 1 - g.attributes.uv.getY(i));
	}
	g.computeVertexNormals();
	add(g, '#ffffff', key);
}
export const roundText = (text, x, y, size, color, scale = 1) =>
	'<text text-anchor="middle" transform="translate(' +
	x +
	' ' +
	y +
	') scale(' +
	scale +
	' 1)" font-size="' +
	size +
	'" fill="' +
	color +
	'">' +
	text +
	'</text>';

// Convert the contour of a supplied mark or typeset legend to closed paths.
// March between pixel centres, keeping the holes in A, B, etc. as inner contours.
export async function relief(source, tolerance = 0.68) {
	const {
		data,
		info: { width: w, height: h }
	} = await (Array.isArray(source) ? artwork(...source) : sharp(source))
		.flatten({ background: '#ffffff' })
		.greyscale()
		.raw()
		.toBuffer({ resolveWithObject: true });
	const links = new Map(),
		points = new Map();
	for (let y = 0; y < h - 1; y++)
		for (let x = 0; x < w - 1; x++) {
			const i = y * w + x;
			const ids = [i, i + 1, i + 1 + w, i + w];
			const edges = [];
			for (let j = 0; j < 4; j++) {
				const a = ids[j],
					b = ids[(j + 1) % 4];
				if (data[a] < 128 === data[b] < 128) continue;
				const k = 2 * Math.min(a, b) + Number(Math.abs(a - b) === w);
				const t = (127.5 - data[a]) / (data[b] - data[a]);
				points.set(
					k,
					new T.Vector2(
						(a % w) + t * ((b % w) - (a % w)),
						-Math.floor(a / w) - t * (Math.floor(b / w) - Math.floor(a / w))
					)
				);
				edges.push([k, data[a] < 128]);
			}
			for (let j = 0; j < edges.length; j += 2) {
				const [[a, inside], [b]] = edges.slice(j, j + 2);
				links.set(inside ? a : b, inside ? b : a);
			}
		}
	function simplify(line) {
		const a = line[0],
			b = line.at(-1),
			delta = b.clone().sub(a);
		let max = tolerance,
			pivot = 0;
		for (let i = 1; i < line.length - 1; i++) {
			const d = line[i].clone().sub(a);
			const gap = delta.lengthSq() ? Math.abs(d.cross(delta)) / delta.length() : d.length();
			if (gap > max) {
				max = gap;
				pivot = i;
			}
		}
		return pivot ? [...simplify(line.slice(0, pivot + 1)), ...simplify(line.slice(pivot))] : [a];
	}
	const path = new T.ShapePath();
	while (links.size) {
		let id = links.keys().next().value;
		const loop = [];
		while (links.has(id)) {
			loop.push(points.get(id));
			const next = links.get(id);
			links.delete(id);
			id = next;
		}
		const line = simplify([...loop, loop[0]]);
		if (line.length < 3) continue;
		path.moveTo(line[0].x, line[0].y);
		for (const p of line.slice(1)) path.lineTo(p.x, p.y);
		path.currentPath.closePath();
	}
	return path.toShapes();
}
