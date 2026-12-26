import { photograph } from './graphics.mjs';
import * as T from 'three';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { add, texture, silver } from '../model-making/geometry.mjs';

export const green = '#13833f',
	white = '#f7f6ec',
	graphite = '#20232a',
	rubber = '#15181e';

// Cut triangles (including interpolated normals) to keep the paint line continuous
// around the nose, doors and tailgate, and open the old roof above the gutter.
function clip(points, plane, positive) {
	if (!points.length) return [];
	const result = [];
	let a = points.at(-1),
		da = plane(a);
	for (const b of points) {
		const db = plane(b);
		if (da < 0 !== db < 0) {
			const t = da / (da - db);
			result.push(a.map((x, i) => x + t * (b[i] - x)));
		}
		if (db >= 0 === positive) result.push(b);
		a = b;
		da = db;
	}
	return result;
}

// A pressed sheet has a shallow crown between sill and belt. Carry its
// reflection across the paint boundary without moving the door edges,
// and leave the existing normals on the wheel arches and trim intact.
function panelNormals(positions, normals) {
	const { smoothstep, clamp } = T.MathUtils;
	const normal = new T.Vector3();
	for (let i = 0; i < positions.count; i++) {
		const x = Math.abs(positions.getX(i)),
			y = positions.getY(i);
		normal.fromBufferAttribute(normals, i);
		const side = smoothstep(Math.abs(normal.x), 0.94, 0.99) * smoothstep(x, 826, 865);
		const crown = smoothstep(y, 540, 720) * (1 - smoothstep(y, 1045, 1230));
		if (!side || !crown) continue;
		normal.y += side * crown * clamp((y - 792) / 1510, -0.085, 0.15);
		normal.normalize();
		normals.setXYZ(i, normal.x, normal.y, normal.z);
	}
}

export async function body(folder) {
	const vertices = [null],
		uv = [null],
		normals = [null],
		batches = new Map();
	let group, material;
	const images = {
		head_glas1: 't3head1',
		head_glas2: 't3head2',

		dash_spd: 'dash_spd',
		dash_mid: 'dash_mid',
		dash_rpm: 'dash_rpm'
	};
	for (const [name, file] of Object.entries(images))
		texture(name, readFileSync(join(folder, file + '.jpg')), 'image/jpeg');
	for (const name of ['indicator', 'rear']) {
		await photograph(name, join(folder, name + '.png'));
		images[name] = name;
	}
	// The separate Last Edition mouldings share the body's paint group.
	// Use their connected shells in the original OBJ, including both end returns.
	const skirts = {
		door_fr: [989, 1743],
		door_fl: [5479, 6233],
		door_side: [146253, 146979],
		body: [173364, 177574]
	};
	function face(points, color, mat = 'paint') {
		if (points.length < 3) return;
		const key = color + mat;
		if (!batches.has(key)) batches.set(key, { color, mat, p: [], n: [], uv: [] });
		const b = batches.get(key);
		for (let i = 2; i < points.length; i++) {
			for (const [x, y, z, nx, ny, nz, u, v] of [points[0], points[i - 1], points[i]]) {
				b.p.push(x, y, z);
				b.n.push(nx, ny, nz);
				if (images[mat]) b.uv.push(u, v);
			}
		}
	}
	const belt = ([, y]) => y - 1098;
	const roof = ([x, y, z]) =>
		y - (1812 + Math.max(0, 1 - (x / 710) ** 2) * (z > 1400 ? 44 : z < -1800 ? 70 : 0));
	const source = readFileSync(join(folder, 'VW T3 Last edition.obj'), 'utf8');
	for (const line of source.split(/\r?\n/)) {
		const [type, ...args] = line.trim().split(/\s+/);
		if (type === 'g') group = args[0];
		if (type === 'usemtl') material = args[0];
		if (type === 'v') {
			const [x, s, h] = args.map(Number);
			// Flatten the windscreen crown together with its seal, pillars and header.
			const crown =
				Math.max(0, 1 - (x / 0.7) ** 2) *
				T.MathUtils.smoothstep(h, 1.49, 1.84) *
				(1 - T.MathUtils.smoothstep(s, 0.82, 1.04));
			// Ease the last part of the header down into the A-pillars with the glass and seal.
			const shoulder =
				24 *
				T.MathUtils.smoothstep(Math.abs(x), 0.31, 0.64) *
				(1 - T.MathUtils.smoothstep(Math.abs(x), 0.65, 0.73)) *
				T.MathUtils.smoothstep(h, 1.66, 1.83) *
				(1 - T.MathUtils.smoothstep(s, 0.766, 0.86));
			vertices.push([
				x * 1000,
				h * 1000 - 39 * crown - shoulder,
				2250 - s * 1000 - 19 * crown + shoulder * 0.48
			]);
		}
		if (type === 'vn') {
			const [x, s, h] = args.map(Number);
			normals.push([x, h, -s]);
		}
		if (type === 'vt') uv.push([+args[0], 1 - args[1]]);
		if (type !== 'f' || /^(tyre_|rim_|mirror_|num_[fr]811|stick811)/.test(group)) continue;
		let points = args.map((t) => {
			const [p, u, n] = t.split('/');
			return [...vertices[p], ...normals[n], ...(uv[u] || [0, 0])];
		});
		// Pull the lamp faces out of the recessed surround, following the curve of the grille.
		if (group.startsWith('head_'))
			for (const p of points) {
				const x = Math.abs(p[0]);
				p[2] += 5 + (44 * (777 - x)) / 337;
				p[0] += Math.sign(p[0]) * (5 + (8 * (777 - x)) / 337);
			}
		const z = points[0][2];
		if (group === 'seat' && z < 610) continue;
		if (
			/^door_f/.test(group) &&
			points.every(([x, y, z]) => Math.abs(x) > 835 && y > 1245 && y < 1520 && z > 1350 && z < 1540)
		)
			continue;
		const id = parseInt(args[0], 10);
		const skirt = skirts[group];
		if (skirt && id >= skirt[0] && id <= skirt[1]) {
			face(points, graphite, 'trim');
			continue;
		}
		if (group === 'body' || group === 'int_roof') points = clip(points, roof, false);
		if (group === 'bump_front' || group === 'bump_rear' || group === 'spoiler')
			face(points, graphite, 'trim');
		else if (material === 'body') {
			face(clip(points, belt, true), white, 'enamel');
			face(clip(points, belt, false), green, 'enamel');
		} else if (material === 'glass') {
			const rear = ['gate_win', 'windows', 'dor_win_s'].includes(group);
			face(points, rear ? '#142331' : '#42556e', rear ? 'smoked' : 'clear');
		} else if (material === 'chrom') face(points, silver, 'alloy');
		else if (material === 'seat') face(points, '#52595b', 'rubber');
		else if (material === 'int_roof') face(points, '#e4e0d4');
		else if (material === 'blinker' && z > 0) {
			// Project the right-hand lens in the photograph around both front corners.
			for (const p of points) {
				const v = T.MathUtils.clamp((p[1] - 600) / 130, 0, 1);
				const u = T.MathUtils.clamp((Math.abs(p[0]) - p[2] + 1360) / 196, 0, 1);
				const bow = Math.sin(Math.PI * u);
				p[6] = (1127 - 505 * u) / 1198;
				p[7] = (505 - 401 * v + bow * (59 - 20 * v)) / 898;
			}
			face(points, '#dcdde0', 'indicator');
		} else if (['tail_red', 'tail_wht', 'blinker'].includes(material)) {
			// Mirror the lower assembly, keeping the clear reversing panel in the centre.
			for (const p of points) {
				const u = (Math.abs(p[0]) - 480) / 309;
				const v = (p[1] - 571) / 119;
				p[6] = (52 + 418 * u) / 613;
				p[7] = (417 - 162 * v - 6 * u * v) / 446;
			}
			face(points, '#ffffff', 'rear');
		} else if (images[material]) face(points, '#ffffff', material);
		else if (material === 'int_floor') face(points, '#35383a', 'rubber');
		else face(points, group === 'grill' || group === 'gaps' ? rubber : graphite, 'rubber');
	}
	if (!batches.has(green + 'enamel') || vertices.length < 100000)
		throw Error('Expected the Last Edition OBJ, with original groups');
	for (const { color, mat, p, n, uv } of batches.values()) {
		const g = new T.BufferGeometry();
		g.setAttribute('position', new T.Float32BufferAttribute(p, 3));
		g.setAttribute('normal', new T.Float32BufferAttribute(n, 3));
		g.normalizeNormals();
		if (mat === 'enamel') panelNormals(g.attributes.position, g.attributes.normal);
		if (uv.length) g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2));
		add(g, color, mat);
	}
}
