// The original monitor artwork uses a 1600 × 666 UV rectangle. Keep its
// random sequence independent of the scenery baked around the workstation.
export const artwork = {
	resolution: [1600, 666],
	focus: [1070, 197],
	anchor: [0.55, 0.32],
	scale: 1
} as const;
export const colours = {
	light: {
		sky: ['#685577', '#f4b8aa', '#ffd6ab', '#f37e74'],
		ridges: ['#e89b88', '#cd817e', '#a36270', '#704f67', '#384461', '#192f42'],
		radius: 62
	},
	dark: {
		sky: ['#0b1428', '#172d50', '#496da0', '#789bce'],
		ridges: ['#294979', '#203d69', '#1e355c', '#162c50', '#12243d', '#0e1c32'],
		radius: 36
	}
};

let seed = 93;
const random = () => (seed = (seed * 16807) % 2147483647) / 2147483647;

function altitude(t: number, i: number) {
	return (
		347 +
		42 * i +
		51 * Math.cos(t * 7 + i * 0.7) +
		19 * Math.sin(t * 18 - i * 0.84) +
		10 * Math.cos(t * 29 + i)
	);
}

export const ridges = colours.light.ridges.map((_, i) => {
	let h = 0;
	const samples = Array.from({ length: 801 }, (_, j) => {
		h = 0.87 * h + random() * 5 - 2.5;
		return Math.round(altitude(j / 800, i) + h);
	});
	// Extend each silhouette into the bleed area without consuming any of the
	// original pseudo-random samples. Fill down past every neighbouring plane.
	const points = Array.from({ length: 1601 }, (_, k) => {
		const j = k - 400;
		const y = samples[j] ?? Math.round(altitude(j / 800, i) + 2 * Math.sin(7 * j + i));
		return j * 2 + ',' + y;
	});
	return {
		samples,
		path: 'M-800 1200 L' + points.join(' ') + ' V1200Z',
		depth: [2, 4, 7, 10, 15, 22][i]
	};
});

export const stars = Array.from({ length: 64 }, () => [random() * 1600, random() * 270]);
