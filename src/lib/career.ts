import type { SpatialScene } from '@spatial-elements/sveltekit';
import type { ContentPage } from './api/content.js';
import { pathFor } from './i18n/locale.js';
import { deskResource, deskShadowTile } from './spatialResources.js';

// Use a common world unit for the desk and lobby during the flight.
// Scaling the full destination, including both eyes and targets, keeps its
// projection but avoids a lateral detour as the stage interpolates depth.
const scale = 0.1;
function point(x: number, y: number, z: number): [number, number, number] {
	return [x * scale, y * scale, z * scale];
}
// Compensate for the half-alpha crossfade between the two lobby photographs.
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
				light: {
					roomMaterials: {
						'lobby-light': lit,
						wordmark: { color: '#008878' },
						'lobby-dark': off,
						'wall-wash': { color: '#fff1df' }
					}
				},
				dark: {
					roomMaterials: {
						'lobby-light': off,
						'lobby-dark': lit,
						wordmark: { color: '#00776d' },
						'wall-wash': { color: '#fffaf6', intensity: 2.15 }
					},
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
			intensity: 0.36,
			exposure: 0.97,
			lights: [
				{ position: [-5, 6, 3], color: '#fff7ed', intensity: 1.64 },
				{ position: [4, 3, 3], color: '#ffe4c5', intensity: 0.8 }
			],
			// The plinth mesh supplies the visible stone. Keep the rectangular
			// receiver inside it so only the moving contact decal shows.
			surface: {
				size: [0.4, 0.26],
				position: point(-3.06, -0.01, 0),
				shadowAtlas: { texture: '/assets/home/podium-shadow.webp', columns: 1 }
			},
			objects: [
				{ resource: deskResource('atrium'), scale, castShadow: false, receiveShadow: false }
			]
		},
		camera: {
			position: point(0, 2.58, 20),
			target: point(0, 1.28, 0),
			fov: 12.06,
			// Supersample the fine print on the oblique bonnet and windscreen.
			renderScale: 1.5,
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
				shadowTile: { ...deskShadowTile('porsche')!, index: 0 },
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
	const y = 5.8 * (intro / (2 * Math.max(width, 320)) + 0.195);
	return {
		position: point(-3.06, y + 2.25, 30),
		target: point(-3.06, y, 0),
		fov: 12.95,
		minAspect: 0.85,
		parallax: 0.12,
		sensorParallax: 0.5
	};
}
