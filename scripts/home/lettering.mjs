// Convex strokes in an eight-unit cap height. Clip each stroke against
// the panel in UV space so the painted letters follow the exact curvature.
import { Vector2, Vector3 } from 'three';
const stem = [0, 0, 1.65, 0, 1.65, 8, 0, 8],
	cap = [0, 0, 6, 0, 6, 1.45, 0, 1.45],
	mid = [0, 3.2, 5.25, 3.2, 5.25, 4.65, 0, 4.65],
	foot = [0, 6.55, 6, 6.55, 6, 8, 0, 8];
const glyphs = {
	V: [
		[0, 0, 1.85, 0, 4.3, 8, 2.4, 8],
		[4.9, 0, 6.7, 0, 4.3, 8, 2.4, 8]
	],
	A: [
		[0, 8, 2.55, 0, 4.5, 0, 1.8, 8],
		[2.55, 0, 4.5, 0, 7, 8, 5.15, 8],
		[1.55, 4.8, 5.45, 4.8, 5.45, 6.1, 1.55, 6.1]
	],
	I: [stem],
	L: [stem, foot],
	E: [stem, cap, mid, foot],
	T: [cap, [2.15, 0, 3.85, 0, 3.85, 8, 2.15, 8]],
	N: [stem, [0, 0, 1.8, 0, 6.6, 8, 4.86, 8], [4.96, 0, 6.6, 0, 6.6, 8, 4.96, 8]],
	K: [stem, [0, 4.5, 4.35, 0, 6.55, 0, 0, 6.6], [2, 4, 3.4, 2.8, 6.8, 8, 4.6, 8]],
	M: [
		stem,
		[0, 0, 2.2, 0, 4.6, 7.85, 3.1, 7.85],
		[5.55, 0, 7.65, 0, 4.6, 7.85, 3.1, 7.85],
		[6, 0, 7.65, 0, 7.65, 8, 6, 8]
	],
	R: [
		stem,
		[0, 0, 4.7, 0, 5.9, 1.4, 0, 1.4],
		[4.3, 0, 6, 1.23, 6, 3.42, 4.3, 4.7],
		[0, 3.35, 5.95, 3.35, 4.4, 4.8, 0, 4.8],
		[2.1, 4, 4.2, 4, 6.7, 8, 4.6, 8]
	],
	'-': [[0, 3.35, 3.8, 3.35, 3.8, 4.65, 0, 4.65]]
};
function label(text, w, h, y) {
	let advance = 0;
	const strokes = [];
	for (const ch of text) {
		let right = 0;
		for (const stroke of glyphs[ch]) {
			const points = [];
			for (let i = 0; i < stroke.length; i += 2) {
				points.push(new Vector2(advance + stroke[i], stroke[i + 1]));
				right = Math.max(right, stroke[i]);
			}
			strokes.push(points);
		}
		advance += right + 0.94;
	}
	for (const path of strokes)
		for (const p of path) p.set(0.5 + w * (p.x / advance - 0.5), y + (h * p.y) / 8);
	return strokes;
}
const lettering = {
	banner: label('VAILLANT-KREMER', 0.745, 0.58, 0.21),
	bonnet: label('KREMER', 0.466, 0.103, 0.683)
};
export function letteringOn(key, points, normals, uv, face) {
	const map = lettering[key];
	if (!map) return;
	const corners = uv.map((pair) => new Vector2(...pair));
	const area = (a, b, c) => (b.x - a.x) * (c.y - a.y) - (b.y - a.y) * (c.x - a.x);
	const [a, b, c] = corners,
		den = area(a, b, c);
	if (Math.abs(den) < 1e-10) return;
	for (let path of map) {
		for (let i = 0; i < 3 && path.length; i++) {
			const start = corners[i],
				end = corners[(i + 1) % 3],
				out = [];
			for (const [j, p] of path.entries()) {
				const q = path[(j + 1) % path.length],
					u = area(start, end, p) / den,
					v = area(start, end, q) / den;
				if (u >= 0) out.push(p);
				if (u * v < 0) out.push(p.clone().lerp(q, u / (u - v)));
			}
			path = out;
		}
		if (path.length < 3) continue;
		const vertices = path.map((p) => {
			const weights = [area(b, c, p) / den, area(c, a, p) / den, area(a, b, p) / den];
			const blend = (vs) =>
				vs.reduce((sum, v, i) => sum.addScaledVector(v, weights[i]), new Vector3());
			const n = blend(normals).normalize();
			return { p: blend(points).addScaledVector(n, 0.0012), n };
		});
		for (let i = 2; i < vertices.length; i++) {
			const triangle = [vertices[0], vertices[i - 1], vertices[i]];
			if (den < 0) triangle.reverse();
			face(
				'letter',
				triangle.map((v) => v.p),
				triangle.map((v) => v.n)
			);
		}
	}
}
