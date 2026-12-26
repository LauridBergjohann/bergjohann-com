import { sheet, at, box, ball, rod, wire, ring, pi, black, steel, silver } from './geometry.mjs';
const ink = '#111623',
	enamel = '#1e2230',
	tire = '#202127',
	amber = '#ff8d0b',
	glass = '#263b48';
function wheel(x, z) {
	at([x, 21, z], [0, 0, 0], () => {
		for (let j = -2; j <= 2; j++)
			rod([0, 0, j * 2.7 - 1.24], [0, 0, j * 2.7 + 1.24], j % 2 ? 20.9 : 20.55, tire, 'rubber', 32);
		rod([0, 0, -6.9], [0, 0, 6.9], 19, tire, 'rubber', 32);
		rod([0, 0, 6.8], [0, 0, 7.4], 12, silver, 'metal', 28);
		ring([0, 0, 7.5], 11, 1, '#fafafa');
		rod([0, 0, 7.3], [0, 0, 9.3], 4.7, steel, 'metal');
		ball([0, 0, 9.3], [3.6, 3.6, 2], silver, 'metal');
		for (let i = 0; i < 10; i++) {
			const a = (i * pi) / 5;
			rod(
				[8.3 * Math.sin(a), 8.3 * Math.cos(a), 7.3],
				[8.3 * Math.sin(a), 8.3 * Math.cos(a), 7.6],
				1.3,
				ink,
				'paint',
				8
			);
			ball([5.4 * Math.cos(a), 5.4 * Math.sin(a), 7.9], [0.76, 0.76, 0.93], silver, 'metal');
		}
	});
}
export function truck() {
	box([0, 25, 0], [316, 12, 39], black, 1);
	box([-118, 61, 0], [74, 47, 51], ink, 4, 'lacquer');
	box([-120, 84.6, 0], [72, 0.9, 1.3], silver, 0, 'metal');
	// Radiator shell with recessed bars and split headlamps
	box([-155, 57, 0], [7, 62, 54], silver, 3, 'metal');
	box([-158.7, 57, 0], [1, 54, 46], '#0c1015', 0.45);
	for (let i = -10; i <= 10; i++)
		box([-159.6, 57, i * 2.1], [1, 53, i % 5 === 0 ? 1.1 : 0.38], steel, 0, 'metal');
	ball([-159.2, 86, 0], [1, 1.8, 4.1], '#bc1e19', 'lacquer');
	box([-160, 18, 0], [7, 16, 96], silver, 1.3, 'metal');
	box([-164, 17, 0], [1, 7, 14], '#e2a43c');
	box([-52, 67, 0], [57, 66, 73], ink, 4, 'lacquer');
	box([-56, 90, 0], [51, 19, 74], glass, 2, 'lens');
	box([-81, 90, 0], [2, 21, 68], silver, 0.8, 'metal');
	for (const s of [-1, 1]) box([-82.3, 90, s * 16.4], [2, 18.8, 31], glass, 1, 'lens');
	box([-53, 102, 0], [64, 7, 79], enamel, 3, 'lacquer');
	box([-87, 101, 0], [13, 3, 78], ink, 1);
	box([5, 74, 0], [64, 84, 86], ink, 6, 'lacquer');
	box([6, 114, 0], [59, 5, 81], enamel, 2, 'lacquer');
	for (let j = -2; j <= 2; j++) ball([-81, 106, j * 16], [4, 2, 2.1], amber, 'lacquer');
	for (const x of [-120, 92, 138]) rod([x, 21, -40], [x, 21, 40], 4, black);
	rod([107, 35, 0], [107, 39, 0], 22, black);
	for (const side of [-1, 1])
		at([0, 0, 0], [0, side < 0 ? pi : 0, 0], () => {
			const f = (x) => x * side;
			for (const x of [-120, 92, 138]) {
				wheel(f(x), 39);
				if (x > 0) rod([f(x), 21, 18], [f(x), 21, 32], 20.5, tire, 'rubber', 28);
			}
			// Rolled fenders
			const arc = (r, z) =>
				Array.from({ length: 29 }, (_, i) => [
					f(-120 + r * Math.cos((i * pi) / 28)),
					21 + r * Math.sin((i * pi) / 28),
					z
				]);
			sheet([arc(25, 23), arc(25, 49), arc(23, 49), arc(23, 23)], ink, 'lacquer');
			wire(arc(24, 49), 0.66, steel, 'metal');
			box([f(-148), 38, 36], [11, 8, 19], silver, 2, 'metal');
			for (const z of [32, 40]) rod([f(-154), 38, z], [f(-155), 38, z], 3.4, '#e5f8ff', 'lens');
			ball([f(-137), 41, 49], [4, 1.7, 1], amber);
			ball([f(-110), 73, 25.9], [5, 2, 0.75], '#bc2520');
			for (const x of [-80, -35]) box([f(x), 74, 37.4], [1.6, 54, 1.5], silver, 0, 'metal');
			box([f(-57), 79, 37.5], [46, 1, 1], silver, 0, 'metal');
			box([f(-41), 72, 37.8], [7, 1.6, 1.5], silver, 0.5, 'metal');
			box([f(12), 79, 43.2], [32, 50, 1], enamel, 0.5, 'lacquer');
			box([f(20), 92, 44], [7, 11, 1], steel, 0, 'metal');
			box([f(20), 92, 44.6], [5, 9, 0.6], glass);
			// Air cleaner, mirrors, twin stacks, tank straps and running boards
			rod([f(-89), 48, 34], [f(-89), 78, 34], 7.7, silver, 'metal', 24);
			for (const y of [51, 54, 72, 76])
				rod([f(-89), y, 34], [f(-89), y + 1, 34], 8.3, steel, 'metal');
			for (const y of [80, 98])
				wire(
					[
						[f(-78), y, 36],
						[f(-72), y, 51],
						[f(-62), y, 38]
					],
					0.8,
					silver,
					'metal'
				);
			box([f(-72), 89, 51], [3, 15, 8], silver, 1.4, 'metal');
			ball([f(-72), 78, 51], [2, 3.6, 3.6], silver, 'metal');
			rod([f(-28), 36, 46], [f(-28), 144, 46], 2.65, silver, 'metal', 20);
			rod([f(-28), 49, 46], [f(-28), 104, 46], 5.4, steel, 'metal', 20);
			for (let y = 51; y < 104; y += 4)
				rod([f(-28), y, 46], [f(-28), y + 1.1, 46], 5.65, silver, 'metal', 20);
			rod([f(-28), 144, 46], [f(-28), 144.4, 46], 2, black);
			rod([f(-51), 28, 26], [f(-51), 28, 42], 11, steel, 'metal');
			box([f(-60), 27, 36], [41, 19, 19], silver, 2, 'metal');
			for (const y of [15, 32]) box([f(-60), y, 42], [44, 2, 15], silver, 0, 'metal');
			rod([f(-25), 24, 34], [f(48), 24, 34], 11.6, silver, 'metal', 26);
			for (const x of [-18, 34]) rod([f(x), 24, 34], [f(x + 3), 24, 34], 12.2, steel, 'metal', 24);
			box([f(159), 21, 31], [2, 26, 29], black);
			box([f(159), 33, 31], [4, 4, 30], silver, 0, 'metal');
			rod([f(-51), 107, side * 13], [f(-77), 107, side * 13], 1.3, silver, 'metal', 12, 4);
		});
}
