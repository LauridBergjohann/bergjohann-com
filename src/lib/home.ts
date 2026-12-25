import type { SpatialScene } from '@spatial-elements/sveltekit';
import { deskResource } from './spatialResources.js';
import shadows from './desk-shadows.json';
import { pathFor, type Locale } from '#lib/i18n/locale.js';

const assets = '/assets/home/';
const hdr = assets + 'poly_haven_studio.loghdr.webp';
const environment: SpatialScene['environment'] = {
	hdr,
	rotation: 0.48,
	// Interior lighting is baked in Cycles. The window and the desk have separate exposure controls.
	roomMaterials: {
		interior: { color: '#ffffff', intensity: 1.17 },
		dusk: { color: '#ffffff', intensity: 1.32 }
	},
	intensity: 0.385,
	exposure: 1.03,
	themes: {
		dark: {
			roomMaterials: {
				interior: { color: '#ded6d1', intensity: 0.67 },
				dusk: { color: '#9cbbf1', intensity: 0.38 }
			},
			intensity: 0.27,
			exposure: 0.79,
			lights: [
				{ position: [-1.6, 2.25, 0.77], intensity: 0.91, color: '#bdd6ff' },
				{ position: [1, 0.78, 0.85], intensity: 0.54, color: '#ffe6d2' }
			]
		}
	},
	surface: {
		size: [1.6, 0.8],
		position: [0, 0, 0],
		thickness: 0.028,
		bevel: 0.004,
		color: '#cab099',
		shadowAtlas: { texture: assets + 'shadows.webp', columns: Object.keys(shadows).length },
		texture: assets + 'black_walnut_veneer_01-diff.webp',
		normalMap: assets + 'black_walnut_veneer_01-nor_gl.webp',
		roughnessMap: assets + 'black_walnut_veneer_01-rough.webp',
		normalScale: 0.32,
		roughness: 0.79,
		textureRepeat: [0.92, 0.46]
	},
	objects: [
		{
			resource: deskResource('interior'),
			layer: 'room',
			castShadow: false,
			receiveShadow: false
		},
		{ resource: deskResource('dusk'), layer: 'room', castShadow: false, receiveShadow: false },
		{ resource: deskResource('desk-frame'), position: [0, 0, 0] }
	],
	lights: [
		{ position: [-1.6, 2.25, 0.77], intensity: 1.95, color: '#e0edff' },
		{ position: [1, 0.78, 0.85], intensity: 0.96, color: '#fff3e5' }
	]
};

type Placement = SpatialScene['placements'][number];
export function deskScene(locale: Locale, title: string): SpatialScene {
	const de = locale === 'de';
	const about = de ? 'ueber-mich/' : 'about/';
	const workshop = de ? 'werkstatt' : 'workshop';
	function item(
		id: string,
		label: string,
		slug: string,
		pose: Omit<Placement, 'object' | 'id'>
	): Placement {
		const source = deskResource(id);
		const tile = shadows[id as keyof typeof shadows];
		return {
			id,
			label,
			href: pathFor(locale, slug),
			object: {
				id: id === 'california' ? 'vw-t3-california' : id,
				title: label,
				kind: 'object',
				hdr,
				geometry: { low: source, high: source }
			},
			restOnSurface: true,
			shadowTile: tile && { ...tile, offset: [tile.offset[0], tile.offset[1]] },
			...pose
		};
	}
	function photo(id: string, label: string, x: number) {
		return item(id, label, about + 'hobbies#hobbies-' + id, {
			position: [x, 0.605, -1.203],
			rotation: [Math.PI / 2, 0, 0],
			restOnSurface: false,
			shadowTile: { ...shadows.frame, offset: [0, 0] },
			portrait: { position: [x * 0.85, 0.633, -1.206], scale: 0.85 }
		});
	}
	const scale = 1 / 24;
	return {
		kind: 'scene',
		id: 'home',
		title,
		href: pathFor(locale),
		environment,
		fallbackImage: assets + 'day.webp',
		portraitFallbackImage: assets + 'day-tall.webp',
		darkFallbackImage: assets + 'night.webp',
		camera: {
			position: [0, 0.72, 1.52],
			target: [0, 0.359, 0],
			fov: 40,
			minAspect: 1.66,
			parallax: 0.36,
			orbit: { yaw: 20, pitch: 14, maxZoom: 3, pan: 0.18 }
		},
		portraitCamera: {
			position: [0, 0.96, 1.57],
			target: [0, 0.26, 0],
			fov: 49,
			minAspect: 0.685,
			parallax: 0.24
		},
		placements: [
			item('office', 'Software', 'software', {
				position: [-0.052, 0, 0],
				restOnSurface: false,
				contacts: [
					[0.052, -0.24, 0.15],
					[-0.268, 0.15, 0.046],
					[0, 0.14, 0.118],
					[0.177, 0.14, 0.118]
				],
				portrait: { scale: 0.8, position: [-0.039, 0, -0.04] }
			}),
			photo('sailing', de ? 'Segeln' : 'Sailing', -0.61),
			photo('cycling', de ? 'Radfahren' : 'Cycling', 0),
			photo('aviation', de ? 'Hubschrauberfliegen' : 'Flying helicopters', 0.61),
			item('california', de ? 'VW T3 · Werkstatt' : 'VW T3 · Workshop', workshop, {
				position: [0.565, 0, -0.173],
				rotation: [0, -0.85, 0],
				scale: scale * 1.15,
				portrait: { position: [0.383, 0, -0.156], rotation: [0, -0.43, 0] }
			}),
			item('porsche', de ? 'Werdegang' : 'Career', about + (de ? 'werdegang' : 'career'), {
				position: [-0.561, 0, 0.024],
				rotation: [0, 1.23, 0],
				scale: scale * 1.05,
				portrait: { position: [-0.425, 0, -0.046] }
			}),
			item('joker', de ? 'Werkstatt' : 'Workshop', workshop, {
				position: [0.562, 0, -0.009],
				rotation: [0, -0.27, 0],
				scale: 1.24,
				portrait: { position: [0.341, 0, 0.017], rotation: [0, -0.19, 0], scale: 1 }
			}),
			item('gamepad', 'B Different Games', 'software/b-different-games', {
				position: [-0.56, 0, 0.257],
				rotation: [0, 0.24, 0],
				portrait: { position: [-0.247, 0, 0.309] }
			}),
			item('bricks', 'Brick Design', de ? 'modellbau/brick-design' : 'model-making/brick-design', {
				position: [0.355, 0, 0.199],
				rotation: [0, -0.27, 0],
				portrait: { position: [0.038, 0, 0.28] }
			}),
			item(
				'ix',
				de ? 'Veröffentlichungen' : 'Publications',
				about + (de ? 'veroeffentlichungen' : 'publications'),
				{
					position: [0.565, 0, 0.203],
					rotation: [0, -0.17, 0],
					portrait: { position: [0.322, 0, 0.208], scale: 0.83 }
				}
			),
			item('transmitter', de ? 'Modellbau' : 'Model making', de ? 'modellbau' : 'model-making', {
				position: [-0.562, 0, -0.215],
				rotation: [0, 0.32, 0],
				portrait: { position: [-0.448, 0, -0.237], scale: 0.81 }
			})
		]
	};
}

/** Both the preloaded and the mounted building table need the same landing pose. */
export function withDeskBricks(scene: SpatialScene): SpatialScene {
	const bricks = deskResource('bricks');
	return {
		...scene,
		placements: [
			...scene.placements,
			{
				id: 'bricks',
				href: null,
				restOnSurface: true,
				position: [0.737, 0, -0.365],
				rotation: [0, -0.27, 0],
				portrait: { position: [0.291, 0, -0.409] },
				object: {
					id: 'bricks',
					kind: 'object',
					title: 'Brick Design',
					hdr: scene.environment.hdr!,
					geometry: { low: bricks, high: bricks }
				}
			}
		]
	};
}
