import type { SpatialScene } from '@spatial-elements/sveltekit';
import type { ContentPage } from './api/content.js';
import { pathFor } from './i18n/locale.js';
import { deskResource } from './spatialResources.js';

// Use a common world unit for the desk and lobby during the flight.
// Scaling the full destination, including both eyes and targets, keeps its
// projection but avoids a lateral detour as the stage interpolates depth.
const scale = 0.1;
function point(x: number, y: number, z: number): [number, number, number] {
	return [x * scale, y * scale, z * scale];
}
const lit = { color: '#ffffff', intensity: 2 };
const off = { color: '#000000' };

export function careerScene(page: ContentPage): SpatialScene {
	const source = deskResource('porsche');
	const hdr = '/assets/home/poly_haven_studio.loghdr.webp';
	return {
		kind: 'scene',
		id: 'career',
		href: pathFor(page.locale, page.slug),
		title: page.title,
		fallbackImage: '/images/career/werdegang-vaillant-porsche.webp',
		portraitFallbackImage: '/images/career/atrium-tall.webp',
		darkFallbackImage: '/images/career/atrium-night.webp',
		environment: {
			themes: {
				light: { roomMaterials: { 'lobby-light': lit, 'lobby-dark': off } },
				dark: {
					roomMaterials: { 'lobby-light': off, 'lobby-dark': lit },
					intensity: 0.28,
					exposure: 0.9,
					lights: [
						{ position: [-6, 3, -2], color: '#91bdff', intensity: 1.55 },
						{ position: [1, 6, 2], color: '#fff8eb', intensity: 0.8 },
						{ position: [3, 2, -4], color: '#ffb16b', intensity: 0.79 }
					]
				}
			},
			hdr,
			rotation: -0.56,
			intensity: 0.63,
			exposure: 1,
			lights: [
				{ position: [-5, 6, 3], color: '#fff7ed', intensity: 1.75 },
				{ position: [4, 3, 3], color: '#ffe1bb', intensity: 0.84 }
			],
			objects: [
				{ resource: deskResource('atrium'), scale, castShadow: false, receiveShadow: false }
			]
		},
		camera: {
			position: point(0, 2.58, 20),
			target: point(0, 1.28, 0),
			fov: 12.06,
			minAspect: 3,
			orbit: false,
			parallax: 0.17
		},
		portraitCamera: portraitCamera(390),
		placements: [
			{
				id: 'porsche',
				href: null,
				position: point(-3.06, 0, 0),
				// Match the direction relative to the eye, compensating for the
				// different lateral offsets of the two cameras.
				rotation: [0, 0.912, 0],
				scale: 1.09 * scale,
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
		position: point(-3.06, y + 2.7, 30),
		target: point(-3.06, y, 0),
		fov: 15.18,
		minAspect: 0.85,
		parallax: 0.12
	};
}
