import type { ThemePreference } from './theme.js';

export const alpine = {
	resolution: [2400, 1200],
	focus: [505, 207],
	anchor: [0.21, 0.18]
} as const;

// 802 × 332 mm bowed LCD. Its visible UV rectangle is shallower than the artwork.
export const panel = [2400, 994] as const;
const source = '/images/heroes/birka/';
const layers = ['01-sky', '02-sun', '03-distant', '04-mist', '05-forest', '06-meadow', '07-birka'];
export const layerUrls = (mode: ThemePreference) =>
	layers.map(
		(name, i) => source + mode + '/' + (mode === 'dark' && i === 1 ? '02-moon' : name) + '.webp'
	);

const mix = (a: number, b: number, p: number) => a + (b - a) * p;

export function composeAlpine(width: number, height: number, p: number) {
	const ratio = width / height;
	// The portal passes through intermediate aspect ratios even on a phone.
	const t = Math.max(0, Math.min(1, (ratio - 0.82) / 0.6));
	const landscape = t * t * (3 - 2 * t);
	// Keep enough opaque artwork beyond both edges for the orbit.
	const scale = Math.max(width / 2400, height / 1200) * 1.05;
	const x = Math.max(
		width - 2350 * scale,
		Math.min(-50 * scale, width * mix(0.78, 0.21, landscape) - 505 * scale)
	);
	const y = Math.max(height - 1175 * scale, Math.min(-25 * scale, height * 0.18 - 207 * scale));
	const place = (depth: number) => ({
		x,
		scale,
		y: Math.min(-25 * scale, Math.max(height - 1175 * scale, y - p * depth * scale))
	});
	// The seven original layers share the same 2400 × 1200 coordinates.
	// Keep the lowest opaque row against the frame, including on ultrawide.
	const groundScale = mix(
		Math.min(width / 1230, height / 2000),
		Math.min(width / 2350, height / 1270),
		landscape
	);
	const groundX = width * mix(0.27, 0.391, landscape) - 900 * groundScale;
	const groundY = height - 1190 * groundScale;
	// Row 552 is the first opaque hair pixel. Reveal from below the opening.
	const top = height + 8 - 552 * groundScale;
	const ground = {
		x: groundX,
		y: mix(top, groundY, p),
		scale: groundScale
	};
	return {
		sky: place(0),
		sun: place(0),
		distant: place(12),
		mist: place(48),
		forest: place(83),
		ground
	};
}

/** Keep the orbit centre attached to the same point in Birka's artwork at every crop. */
export function alpineCamera(width: number, height: number) {
	const { ground } = composeAlpine(width, height, 1);
	return {
		target: [ground.x + 900 * ground.scale, ground.y + 860 * ground.scale],
		distance: Math.max(width * 1.5, height * 0.94),
		orbit: [2.6, 1.45]
	} as const;
}
