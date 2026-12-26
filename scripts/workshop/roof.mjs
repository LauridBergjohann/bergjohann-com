import * as T from 'three';
import { join } from 'node:path';
import { add, sheet, wire, box, rod, pi, silver, ball, steel } from '../model-making/geometry.mjs';
import { white, graphite, rubber } from './body.mjs';
import { badge, graphic, relief } from './graphics.mjs';
const samples = (n, fn) => Array.from({ length: n + 1 }, (_, i) => fn(i / n));
const sides = [-1, 1];
const base = 1793;
// Each station is distance from nose, crown height, corner radius,
// setback at each side, bow in plan and rise at the centre.
const stations = [
	[723, 1844, 7, 0, 47, 39],
	[734, 1862, 10, 0, 47, 43],
	[890, 2070, 24, 24, 55, 48],
	[920, 2087, 32, 28, 48, 38],
	[960, 2094, 36, 32, 34, 32],
	[1010, 2095, 36, 32, 0, 32],
	[1540, 2095, 36, 32, 0, 32],
	[1580, 2100, 36, 32, 0, 32],
	[1610, 2113, 36, 35, 0, 32],
	[1940, 2420, 54, 133, 0, 32],
	[1970, 2441, 61, 138, 0, 32],
	[2010, 2450, 65, 138, 0, 32],
	[2100, 2455, 67, 138, 0, 32],
	[2350, 2464, 69, 139, 0, 32],
	[2600, 2470, 70, 139, 0, 32],
	[2840, 2472, 70, 139, 0, 32],
	[3060, 2470, 70, 139, 0, 32],
	[3300, 2464, 69, 139, 0, 32],
	[3530, 2454, 68, 138, 0, 32],
	[3760, 2441, 66, 136, 0, 32],
	[3820, 2431, 65, 135, 0, 32],
	[3860, 2415, 58, 130, 0, 32],
	[3895, 2380, 50, 122, 0, 31],
	[4120, 1930, 32, 16, -24, 24],
	[4170, 1810, 12, 2, -32, 7]
];
function cross([s, h, r, taper, bow, rise]) {
	const a = 750 - taper;
	const pt = (x, y) => [x, y, 2250 - s - bow * (x / a) ** 2];
	const shoulder = (side) =>
		samples(8, (t) =>
			pt(side * (a - r + r * Math.sin((t * pi) / 2)), h - rise - r + r * Math.cos((t * pi) / 2))
		);
	const top = samples(32, (t) => {
		const f = 2 * t - 1;
		return pt((a - r) * f, h - rise * f * f);
	});
	return [...shoulder(-1).reverse().slice(0, -1), ...top, ...shoulder(1).slice(1)];
}
function station(s) {
	const i = stations.findIndex((row) => row[0] >= s);
	if (!i) return stations[0];
	const a = stations[i - 1],
		b = stations[i];
	return a.map((v, k) => v + ((b[k] - v) * (s - a[0])) / (b[0] - a[0]));
}
const hatches = [2350, 3400];
const panes = [
	{ centre: 1775, depth: 300, corner: 46, front: true },
	...hatches.map((centre) => ({ centre, depth: 504, corner: 41, front: false }))
];
// Use matching rows for the shell, reveal, seal and glazing. The aperture is open
// all the way through to the upper bed, even at the rounded corners.
function paneRows({ centre, depth, corner, front }, inset, lift, dome) {
	const half = depth / 2 - inset,
		radius = corner - inset;
	return samples(48, (t) => {
		const dz = half * (2 * t - 1);
		const s = centre + dz;
		const [, h, r, taper, , rise] = station(s);
		const dy = Math.max(0, Math.abs(dz) - half + radius);
		const w =
			(front ? 579 - dz * 0.31 : 261) -
			inset -
			radius +
			Math.sqrt(Math.max(0, radius ** 2 - dy ** 2));
		return samples(32, (u) => {
			const x = w * (2 * u - 1),
				f = x / (750 - taper - r);
			const d = lift + dome * (1 - (dz / half) ** 2) * (1 - (2 * u - 1) ** 2);
			return [x, h - rise * f * f + d * (front ? 0.731 : 1), 2250 - s + (front ? 0.681 * d : 0)];
		});
	});
}
function perimeter(rows) {
	return [
		...rows[0],
		...rows.slice(1).map((row) => row.at(-1)),
		...rows.at(-1).slice(0, -1).reverse(),
		...rows
			.slice(0, -1)
			.reverse()
			.map((row) => row[0])
	];
}
function glazing(pane) {
	const front = pane.front;
	const rows = (a, h, d = 0) => paneRows(pane, a, h, d);
	const rim = (a, h) => perimeter(rows(a, h));
	if (front) sheet([rim(0, 0), rim(1, 8), rim(5, 14), rim(14, 14), rim(17, 11)], rubber, 'rubber');
	else {
		sheet([rim(0, 0), rim(2, 20), rim(8, 28), rim(31, 28), rim(31, -16)], white, 'gelcoat');
		sheet([rim(4, 26), rim(5, 34), rim(11, 37), rim(23, 36), rim(25, 27)], rubber, 'rubber');
		sheet([rim(1, 31), rim(3, 43), rim(10, 52), rim(19, 54), rim(27, 52)], '#394755', 'lens');
		const [, h] = station(pane.centre);
		box([0, h + 25, 2250 - pane.centre + 251], [495, 29, 25], graphite, 8);
		for (const side of sides) {
			box([side * 213, h + 21, 2250 - pane.centre], [17, 11, 410], silver, 5, 'alloy');
			for (const z of [-174, 0, 174])
				ball([side * 213, h + 30, 2250 - pane.centre + z], [6, 4, 6], steel, 'alloy');
		}
	}
	sheet(front ? rows(17, 11, 24) : rows(27, 52, 29), '#142331', 'smoked');
}
// Thin bonded laminate. Follow the front shelf's moulded cross section, including
// the slight sweep of its forward edge above the Westfalia lettering.
async function solarPanel() {
	const cell =
		'<pattern id="cells" width="300" height="264" patternUnits="userSpaceOnUse" x="30" y="30">' +
		'<path d="M22 4H278L296 22V242L278 260H22L4 242V22Z" fill="#19263c" stroke="#607183" stroke-width="2"/>' +
		'<path stroke="#485569" stroke-width="1.8" d="' +
		Array.from({ length: 28 }, (_, i) => 'M15 ' + (24 + 8 * i) + 'h270').join(' ') +
		'"/>' +
		'<path stroke="#919ca7" stroke-width="3" d="M56 4v256M150 4v256M244 4v256"/></pattern>';
	await graphic(
		'solar',
		2460,
		1116,
		'<defs>' +
			cell +
			'</defs><rect width="2460" height="1116" rx="22" fill="#11161e"/><rect x="30" y="30" width="2400" height="1056" fill="url(#cells)"/>'
	);
	const project = (x, v, lift) => {
		const [s, h, r, taper, bow, rise] = station(1255 + v);
		return [
			x,
			h - rise * (x / (750 - taper - r)) ** 2 + lift,
			2250 - s - bow * (x / (750 - taper)) ** 2
		];
	};
	badge('solar', 1230, 558, (x, v) => project(x, v, 4));
	for (const sign of sides) {
		sheet(
			[0, 3.8].map((lift) => samples(48, (t) => project(615 * (2 * t - 1), sign * 279, lift))),
			rubber,
			'rubber'
		);
		sheet(
			[0, 3.8].map((lift) => samples(12, (t) => project(sign * 615, 279 * (2 * t - 1), lift))),
			rubber,
			'rubber'
		);
	}
}
// Mould the sill and uprights into the shell itself. The three recessed
// fields open into the curved shoulder, with a radius at each lower corner.
function reinforcedSide(edge, side) {
	const smooth = T.MathUtils.smoothstep;
	const shoulder = edge.map(([x, y, z]) => [2250 - z, y, Math.abs(x)]);
	const at = (s) => {
		const i = shoulder.findIndex(([u]) => u >= s);
		if (i <= 0) return shoulder[i === 0 ? 0 : shoulder.length - 1];
		const [u, h, x] = shoulder[i - 1],
			[v, k, w] = shoulder[i];
		const f = (s - u) / (v - u);
		return [s, h + f * (k - h), x + f * (w - x)];
	};
	function recess(s, y, left, right, bottom) {
		const r = 46,
			u = Math.max(left - s, s - right) + r,
			v = bottom - y + r;
		const d = Math.min(0, Math.max(u, v)) + Math.hypot(Math.max(0, u), Math.max(0, v)) - r;
		return 1 - smooth(d, -14, 14);
	}
	const flank = (s, y) => {
		const [, top, x] = at(s);
		const height = y - base;
		const back = Math.max(0, y - 1945);
		const field = Math.max(
			recess(s, y, 982, 1660 + back * 0.105, 1944),
			recess(s, y, 1854 - back * 0.14, 2350, 1945),
			recess(s, y, 2530, 3902 - back * 0.337, 1945)
		);
		const feather =
			smooth(height, 6, 42) *
			smooth(top - y, 0, 45) *
			smooth(s, 813, 964) *
			smooth(4105 - s, 0, 156);
		return 750 + ((x - 750) * height) / (top - base) + 11 * feather * (1 - field);
	};
	// Sample densely only along the returns. Keep every original roof station
	// so the edge meets the curved shoulder exactly, including the bowed nose.
	const along = new Set(shoulder.map(([s]) => s));
	for (const [a, b] of [
		[944, 1060],
		[1584, 1712],
		[1776, 1920],
		[2288, 2376],
		[2504, 2592],
		[3736, 3944]
	]) {
		for (let s = a; s <= b; s += 7) if (!shoulder.some(([x]) => Math.abs(s - x) < 2)) along.add(s);
	}
	const heights = [
		0, 7, 18, 32, 46, 99, 125, 137, 144, 150, 156, 162, 169, 180, 195, 210, 234, 262, 290, 318, 346,
		374, 402, 430, 458, 486, 514, 542
	];
	const columns = [...along]
		.sort((a, b) => a - b)
		.map((s) => {
			const [, top] = at(s);
			const ys = heights
				.map((d) => base + d)
				.concat([top - 44, top - 29, top - 14, top])
				.map((y) => T.MathUtils.clamp(y, base, top))
				.sort((a, b) => a - b);
			return ys.map((y) => [side * flank(s, y), y, 2250 - s]);
		});
	// Sample the surface slope directly: wide flat spans and closely spaced
	// fillets must not weight one another's highlights.
	const normals = [];
	for (const column of columns)
		for (const [, y, z] of column) {
			const s = 2250 - z;
			const dy = flank(s, y + 3) - flank(s, y - 3);
			const ds = flank(s + 3, y) - flank(s - 3, y);
			normals.push(...new T.Vector3(6, -side * dy, side * ds).normalize().toArray());
		}
	sheet(columns, white, 'gelcoat', normals);
	return flank;
}

export async function roof(folder) {
	const sections = stations.map(cross);
	for (const row of [sections.map((row) => row.slice(0, 9)), sections.map((row) => row.slice(-9))])
		sheet(row, white, 'gelcoat');
	let start = stations[0][0];
	function solid(end) {
		const rows = [station(start), ...stations.filter(([s]) => s > start && s < end), station(end)];
		// Match the exact corner samples of the adjacent apertures.
		sheet(
			rows.map(([s, h, r, taper, bow, rise]) => {
				const a = 750 - taper - r;
				const pane = panes.find((p) => Math.abs(p.centre - s) === p.depth / 2);
				const w = pane
					? Math.abs(paneRows(pane, 0, 0, 0).at(s < pane.centre ? 0 : -1)[0][0])
					: a * 0.65;
				const xs = [
					...samples(10, (t) => -a + (a - w) * t).slice(0, -1),
					...samples(32, (t) => w * (2 * t - 1)),
					...samples(10, (t) => w + (a - w) * t).slice(1)
				];
				return xs.map((x) => [
					x,
					h - rise * (x / a) ** 2,
					2250 - s - bow * (x / (750 - taper)) ** 2
				]);
			}),
			white,
			'gelcoat'
		);
	}
	for (const pane of panes) {
		solid(pane.centre - pane.depth / 2);
		const opening = paneRows(pane, 0, 0, 0);
		for (const side of sides) {
			sheet(
				opening.map((row) => {
					const [x, , z] = row.at(side === 1 ? -1 : 0);
					const [, h, r, taper, , rise] = station(2250 - z),
						a = 750 - taper - r;
					return samples(10, (t) => {
						const u = x + t * (side * a - x);
						return [u, h - rise * (u / a) ** 2, z];
					});
				}),
				white,
				'gelcoat'
			);
		}
		start = pane.centre + pane.depth / 2;
	}
	solid(stations.at(-1)[0]);
	for (const side of sides) {
		const end = (row) => row.at(side > 0 ? -1 : 0);
		const edge = sections.map(end);
		// Turn the header seal down onto the original A-pillar rubber.
		wire(
			[
				[side * 620, 1796, 1506],
				[side * 644, 1795, 1511],
				[side * 660, 1786, 1522],
				[side * 668, 1772, 1540],
				[side * 675, 1758, 1556]
			],
			12,
			rubber,
			'rubber',
			true
		);
		// The lower moulding is straight, the upper shell tapers inwards.
		const flank = reinforcedSide(edge, side);
		for (const [x, h, r, c] of [
			[748, 1797, 13, rubber],
			[758, 1796, 4, silver],
			[748, 1811, 6, white]
		]) {
			wire(
				[
					[side * x, h, 1483],
					[side * x, h, -1896]
				],
				r,
				c,
				c === silver ? 'metal' : 'paint'
			);
		}
		for (const [s, h] of [
			[1630, 1900],
			[1620, 2060],
			[3960, 1900],
			[3870, 2090]
		])
			ball([side * flank(s, h), h, 2250 - s], [4, 9, 9], silver, 'metal');
	}
	for (const i of [0, sections.length - 1]) {
		const edge = sections[i];
		const bottom = edge.map(([x, y, z]) => [x, i ? 1768 : y - 41, z + 1]);
		sheet([bottom, edge], white, 'gelcoat');
		wire(
			edge.map(([x, y, z]) => [x, y - 17, z + (i ? -3 : 10)]),
			19,
			rubber,
			'rubber'
		);
	}
	for (const pane of panes) glazing(pane);
	// Trace the supplied Westfalia mark onto the curved front step.
	const logo = new T.ShapeGeometry(await relief(join(folder, 'westfalia.png')));
	const p = logo.attributes.position;
	for (let i = 0; i < p.count; i++) {
		const x = 330 + 0.8 * (p.getX(i) - 300),
			f = (x / 696) ** 2,
			t = 0.622 + ((p.getY(i) + 300) * 0.8) / 249;
		p.setXYZ(i, x, 1862 + 208 * t - (43 + 5 * t) * f + 3, 1516 - 156 * t - (47 + 8 * t) * f + 4);
	}
	logo.computeVertexNormals();
	add(logo, graphite, 'rubber');
	await solarPanel();
	// Awning on sliding-door side
	for (const z of [-1470, -460, 765]) box([-738, 1930, z], [105, 108, 77], silver, 9, 'alloy');
	// Shallow aluminium cassette with a radiused top and recessed lower edge.
	const section = [
		[-740, 1878],
		[-740, 1983],
		[-746, 2006],
		[-757, 2017],
		[-773, 2022],
		[-789, 2019],
		[-803, 2009],
		[-814, 1993],
		[-820, 1973],
		[-824, 1910],
		[-819, 1892],
		[-801, 1872],
		[-777, 1870],
		[-740, 1878]
	];
	const profile = (z) => section.map(([x, y]) => [x, y, z]);
	sheet([profile(-1832), profile(1068)], white, 'gelcoat');
	for (const z of [-1832, 1068]) {
		sheet([profile(z), section.map(() => [-780, 1946, z])], '#deded9', 'gelcoat');
		const seam = z + (z > 0 ? -43 : 43);
		wire(profile(seam), 1.6, '#868985');
	}
	box([-823, 1934, -382], [8, 84, 2808], white, 4);
	box([-824, 1894, -382], [5, 4, 2806], '#adafa9', 1);
	rod([-784, 1886, 1038], [-784, 1862, 1047], 13, silver, 'alloy');
	await graphic(
		'awning',
		900,
		120,
		'<text x="0" y="98" font-weight="900" font-size="129">THULE</text><text x="512" y="96" font-size="86" font-weight="normal">Omnistor</text>'
	);
	badge('awning', 284, 38, (x, y) => [-829, 1930 + y, -1520 + x]);
}
