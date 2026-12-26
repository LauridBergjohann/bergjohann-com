import type { SpatialScene } from '@spatial-elements/sveltekit';
import { deskResource } from './spatialResources.js';
import shadows from './desk-shadows.json';
import { pathFor, type Locale } from '#lib/i18n/locale.js';

const assets = '/assets/home/';
const hdr = assets + 'poly_haven_studio.loghdr.webp';
const day = { color: '#ffffff', intensity: 2 },
	off = { color: '#000000' };
const environment: SpatialScene['environment'] = {
	hdr,
	rotation: 0.75,
	intensity: 0.54,
	exposure: 1,
	themes: {
		light: {
			roomMaterials: { AM: day, PM: off, ceiling: { color: '#e3d8cd' }, led: { color: '#ccccbf' } },
			taskLights: false
		},
		dark: {
			roomMaterials: {
				AM: off,
				PM: day,
				ceiling: { color: '#0b1421' },
				led: { color: '#ffc365', intensity: 3.6 }
			},
			intensity: 0.147,
			exposure: 0.93,
			taskLights: true,
			surface: {
				color: '#79788c',
				reflectionIntensity: 0.1,
				bakedLight: { lightColor: '#fcb374', overlayColor: '#6e6a78' }
			},
			lights: [
				{ position: [2, 1.45, -1.05], intensity: 0.86, color: '#90b9ff' },
				{ position: [-0.44, 2, 0.62], intensity: 1.26, color: '#ffd9a8' }
			]
		}
	},
	surface: {
		// Use the room's eye-level visibility rule for the entire fixed set.
		kind: 'floor',
		size: [1.64, 0.8],
		position: [0.06, 0, 0],
		texture: assets + 'task.webp',
		bakedLight: { lightColor: '#000000', overlayColor: '#fff9f0' },
		thickness: 0.004,
		bevel: 0.0015,
		color: '#f9eddf',
		roughness: 0.82,
		shadowAtlas: { texture: assets + 'shadows.webp', columns: Object.keys(shadows).length }
	},
	objects: [
		{ resource: deskResource('study'), layer: 'room', baked: true },
		{ resource: deskResource('joinery'), castShadow: false }
	],
	lights: [
		{ position: [2, 2.3, 0.14], intensity: 1.9, color: '#fff1df' },
		{ position: [-1, 1.75, 2], intensity: 0.95, color: '#fff7ed' }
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
		const source = deskResource(id === 'office' ? 'workstation' : id);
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
	function photo(id: 'sailing' | 'cycling' | 'aviation', label: string, x: number) {
		return item(id, label, about + 'hobbies#hobbies-' + id, {
			position: [x, 0.617, -0.428],
			rotation: [Math.PI / 2, 0, 0],
			scale: 0.55,
			restOnSurface: false,
			contacts: []
		});
	}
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
			position: [0.37, 0.52, 1.98],
			// Pivot 70% down the same optical ray. The lens, eye and neutral
			// framing stay fixed; even at -10° the eye clears the room fade.
			target: [0.1145, 0.373, 0.594],
			fov: 29.4,
			minAspect: 2,
			parallax: 0.35,
			orbit: { yaw: 15, pitch: 10, maxZoom: 3, pan: 0.15 }
		},
		portraitCamera: {
			position: [0.29, 1.04, 1.99],
			target: [0.076, 0.838, 0],
			fov: 61,
			minAspect: 0.739,
			parallax: 0.24
		},
		placements: [
			photo('sailing', de ? 'Segeln' : 'Sailing', -0.34),
			photo('cycling', de ? 'Radfahren' : 'Cycling', 0),
			photo('aviation', de ? 'Hubschrauberfliegen' : 'Flying helicopters', 0.34),
			item('office', 'Software', 'software', {
				position: [-0.052, 0, 0],
				restOnSurface: false,
				taskLight: {
					position: [0.052, 0.435, -0.198],
					size: [0.436, 0.006, 0.003],
					color: '#ffc16d',
					intensity: 2.4,
					range: 1.25,
					direction: [0, -1, 0.71]
				}
			}),
			item('california', de ? 'VW T3 · Werkstatt' : 'VW T3 · Workshop', workshop, {
				position: [0.7, 0.348, -0.329],
				rotation: [0, -0.8, 0],
				scale: 0.046
			}),
			item('transmitter', de ? 'Modellbau' : 'Model making', de ? 'modellbau' : 'model-making', {
				position: [0.637, 0.105, -0.364],
				scale: 0.79
			}),
			item('gamepad', 'B Different Games', 'software/b-different-games', {
				position: [0.85, 0.188, -0.377],
				rotation: [Math.PI / 2, 0, 0],
				restOnSurface: false,
				contacts: [],
				shadowTile: undefined
			}),
			item('porsche', de ? 'Werdegang' : 'Career', about + (de ? 'werdegang' : 'career'), {
				position: [-0.552, 0, 0.173],
				rotation: [0, 1.23, 0],
				scale: 0.056,
				portrait: { position: [-0.544, 0, 0.198], scale: 0.059 }
			}),
			item('joker', de ? 'Werkstatt' : 'Workshop', workshop, {
				position: [0.594, 0, -0.132],
				rotation: [0, 0.235, 0],
				scale: 1.42
			}),
			item('bricks', 'Brick Design', de ? 'modellbau/brick-design' : 'model-making/brick-design', {
				position: [0.397, 0, 0.147],
				rotation: [0, -0.27, 0],
				scale: 1.1
			}),
			item(
				'ix',
				de ? 'Veröffentlichungen' : 'Publications',
				about + (de ? 'veroeffentlichungen' : 'publications'),
				{
					position: [0.643, 0, 0.146],
					rotation: [0, -0.14, 0],
					scale: 1.01,
					portrait: { position: [0.607, 0, 0.15], scale: 0.91 }
				}
			)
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
