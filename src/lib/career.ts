import type { SpatialScene } from '@spatial-elements/sveltekit';
import type { ContentPage } from './api/content.js';
import { pathFor } from './i18n/locale.js';
import { deskResource } from './spatialResources.js';

export function careerScene(page: ContentPage): SpatialScene {
	const source = deskResource('porsche');
	const hdr = '/assets/home/poly_haven_studio.loghdr.webp';
	return {
		kind: 'scene',
		id: 'career',
		href: pathFor(page.locale, page.slug),
		title: page.title,
		fallbackImage: '/images/career/werdegang-vaillant-porsche.webp',
		environment: {
			hdr,
			rotation: 0.76,
			intensity: 0.63,
			exposure: 1,
			lights: [
				{ position: [4, 6, 3], color: '#fff7ed', intensity: 1.75 },
				{ position: [-5, 3, 4], color: '#ffe1bb', intensity: 0.84 }
			],
			objects: [{ resource: deskResource('atrium'), castShadow: false, receiveShadow: false }]
		},
		camera: {
			position: [0, 1.96, 20],
			target: [0, 1.22, 0],
			fov: 12.06,
			minAspect: 3,
			orbit: false,
			parallax: 0.32
		},
		portraitCamera: portraitCamera(390),
		placements: [
			{
				id: 'porsche',
				href: null,
				position: [3.11, 0, 0],
				rotation: [0, -0.965, 0],
				scale: 1.09,
				restOnSurface: true,
				contacts: [],
				object: {
					id: 'porsche',
					title: 'Vaillant Porsche 911 Turbo',
					kind: 'object',
					hdr,
					geometry: { low: source, high: source }
				}
			}
		]
	};
}

// The intro sits above the photograph in portrait. Keep the plinth near
// the bottom edge as the copy takes up a larger share of a narrow screen.
// A longer lens also keeps the floor in frame behind the plinth.
export function portraitCamera(width: number): SpatialScene['portraitCamera'] {
	const intro = width < 360 ? 432 : 368;
	const y = 6.8 * (intro / (2 * Math.max(width, 320)) + 0.21);
	return {
		position: [3.1, y + 2.7, 30],
		target: [3.1, y, 0],
		fov: 15.18,
		minAspect: 0.85,
		parallax: 0.2
	};
}
