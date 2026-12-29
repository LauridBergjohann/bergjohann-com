import { deskPrints } from './deskPrints.js';
import type { SpatialScene } from '@spatial-elements/sveltekit';
import { deskResource, deskShadowAtlas, deskShadowTile } from './spatialResources.js';
import { pathFor, type Locale } from '#lib/i18n/locale.js';

const assets = '/assets/home/';
const hdr = assets + 'poly_haven_studio.loghdr.webp';
const daylight = { color: '#fffbf6', intensity: 1.37 },
	night = { color: '#ffffff', intensity: 2 },
	off = { color: '#000000' };
const environment: SpatialScene['environment'] = {
	hdr,
	rotation: 0.75,
	intensity: 0.4,
	exposure: 0.845,
	themes: {
		light: {
			roomMaterials: {
				AM: daylight,
				PM: off,
				ceiling: { color: '#e3d8cd' },
				led: { color: '#ccccbf' }
			},
			taskLights: false
		},
		dark: {
			roomMaterials: {
				AM: off,
				PM: night,
				ceiling: { color: '#232529' },
				led: { color: '#ffc365', intensity: 3.6 }
			},
			intensity: 0.147,
			exposure: 0.93,
			taskLights: true,
			surface: {
				color: '#827a7b',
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
		bakedLight: { lightColor: '#000000', overlayColor: '#eee4d8' },
		thickness: 0.004,
		bevel: 0.0015,
		color: '#f2d5b3',
		roughness: 0.82,
		shadowAtlas: deskShadowAtlas
	},
	objects: [
		{ resource: deskResource('study'), layer: 'room', baked: true },
		{ resource: deskResource('joinery'), castShadow: false }
	],
	lights: [
		{ position: [2, 2.3, 0.14], intensity: 1.53, color: '#fff1df' },
		{ position: [-1, 1.75, 2], intensity: 0.82, color: '#fff7ed' }
	]
};

type Placement = SpatialScene['placements'][number];
export function deskScene(locale: Locale, title: string): SpatialScene {
	const de = locale === 'de';
	const about = de ? 'ueber-mich/' : 'about/';
	const workshop = de ? 'werkstatt' : 'workshop';
	function item(
		id: Parameters<typeof deskResource>[0],
		label: string,
		slug: string | null,
		pose: Omit<Placement, 'object' | 'id'>
	): Placement {
		const source = deskResource(id === 'office' ? 'workstation' : id);
		return {
			id,
			label,
			href: slug === null ? null : pathFor(locale, slug),
			object: {
				id: id === 'california' ? 'vw-t3-california' : id,
				title: label,
				kind: 'object',
				hdr,
				geometry: { low: source, high: source }
			},
			restOnSurface: true,
			shadowTile: deskShadowTile(id),
			...pose
		};
	}
	function photo(id: keyof typeof deskPrints, label: string, x: number) {
		return item(id, label, about + 'hobbies#' + deskPrints[id].target, {
			transition: { type: 'shared-image', ...deskPrints[id] },
			position: [x - 0.035, 0.576, -0.428],
			rotation: [Math.PI / 2, 0, 0],
			scale: 0.58,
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
			position: [0.136, 0.78, 1.87],
			// Pivot partway down the sightline to the middle of the desk.
			target: [0.018, 0.457, 0.56],
			fov: 28.9,
			renderScale: 2,
			minAspect: 2,
			parallax: 0.35,
			orbit: { yaw: 15, pitch: 10, maxZoom: 3, pan: 0.15 }
		},
		portraitCamera: {
			position: [0.174, 1.13, 2.015],
			target: [-0.024, 0.69, 0],
			// The tall desk poster uses the same centred crop on first paint.
			fov: 49,
			minAspect: 0.67,
			parallax: 0.24,
			sensorParallax: 0.55
		},
		placements: [
			photo('sailing', de ? 'Segeln' : 'Sailing', -0.348),
			photo('cycling', de ? 'Radfahren' : 'Cycling', 0),
			photo('aviation', de ? 'Hubschrauberfliegen' : 'Flying helicopters', 0.348),
			item('office', de ? 'Arbeitsplatz' : 'Workstation', null, {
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
				position: [0.713, 0.348, -0.297],
				rotation: [0, -1.12, 0],
				scale: 0.0598
			}),
			item('transmitter', de ? 'Modellbau' : 'Model making', de ? 'modellbau' : 'model-making', {
				position: [0.637, 0.105, -0.364],
				scale: 0.79
			}),
			item('gamepad', 'B Different Games', 'software/b-different-games', {
				position: [0.85, 0.188, -0.393],
				rotation: [Math.PI / 2, 0, 0],
				restOnSurface: false,
				contacts: [],
				shadowTile: undefined
			}),
			item('porsche', de ? 'Werdegang' : 'Career', about + (de ? 'werdegang' : 'career'), {
				position: [-0.552, 0, 0.173],
				rotation: [0, 1.01, 0],
				scale: 0.056,
				portrait: { position: [-0.526, 0, 0.128], scale: 0.059 }
			}),
			item('joker', de ? 'Werkstatt' : 'Workshop', workshop, {
				position: [0.542, 0, 0.265],
				rotation: [0, 0.13, 0],
				scale: 1.64,
				portrait: { position: [0.524, 0, 0.231] }
			}),
			item('bricks', 'Brick Design', de ? 'modellbau/brick-design' : 'model-making/brick-design', {
				position: [0.387, 0, 0.01],
				rotation: [0, -0.27, 0],
				scale: 1.1
			}),
			item(
				'ix',
				de ? 'Veröffentlichungen' : 'Publications',
				about + (de ? 'veroeffentlichungen' : 'publications'),
				{
					position: [0.642, 0, -0.072],
					rotation: [0, -0.14, 0],
					scale: 1.01,
					portrait: { position: [0.611, 0, -0.065], scale: 0.91 }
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
