import type { SpatialCompositionLayer } from '@spatial-elements/core';

export const aircraftArrival = [0.7, 1] as const;
export const aircraftDeparture = [0, 0.36] as const;

// Share the start of the aircraft's approach with the window that contains it.
export const softwareLayers = [
	{
		id: 'desktop-software',
		renderer: 'editor',
		pose: [-0.105, 12, -3, -2],
		box: {
			x: 62,
			horizontalShift: [-20.5, 47.15],
			y: 34.8,
			width: 24,
			heightLimit: 53,
			maxWidth: 560
		},
		portrait: { x: 31, y: 76, width: 52, heightLimit: 49.5, maxWidth: 265, fromBottom: true },
		tablet: { x: 24, y: 76, width: 52, heightLimit: 49.5, maxWidth: 265, fromBottom: true }
	},
	{
		id: 'page-sections',
		renderer: 'project',
		pose: [-0.045, -8, 2, 2],
		order: 4,
		box: { x: 62, horizontalShift: [-5.2, 11.96], y: 57.5, width: 21, heightLimit: 46 },
		portrait: { x: 76, y: 76, width: 32, heightLimit: 30.5, maxWidth: 165, fromBottom: true },
		tablet: { x: 49, y: 62, width: 23, heightLimit: 36, fromBottom: true },
		enter: { interval: [0.6, 0.84] }
	},
	{
		id: 'spatial-elements',
		renderer: 'project',
		pose: [-0.065, -14, -4, 2],
		order: 3,
		eye: true,
		box: { x: 62, horizontalShift: [21.4, 49.22], y: 33, width: 24.4, heightLimit: 53 },
		portrait: { x: 74, y: 41.8, width: 38, heightLimit: 36, maxWidth: 216, fromBottom: true },
		tablet: { x: 79, y: 79, width: 26, heightLimit: 45.7, fromBottom: true },
		enter: { interval: [aircraftArrival[0], 0.95] }
	},
	{
		id: 'b-different-games',
		renderer: 'project',
		pose: [-0.028, -10, 4, -2],
		order: 2,
		box: { x: 62, horizontalShift: [19.5, 44.85], y: 71, width: 24, heightLimit: 48 },
		portrait: { x: 74, y: 16, width: 38, heightLimit: 36, maxWidth: 216, fromBottom: true },
		tablet: { x: 79, y: 41, width: 26, heightLimit: 45.7, fromBottom: true },
		enter: { interval: [0.67, 0.9] }
	}
] as const satisfies readonly SpatialCompositionLayer[];
