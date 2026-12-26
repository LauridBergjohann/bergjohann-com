import type { SpatialScene, SpatialObject } from '@spatial-elements/sveltekit';
import type { ContentPage } from '#lib/api/content.js';
import type { Locale } from '#lib/i18n/locale.js';
import { pathFor } from '#lib/i18n/locale.js';

import { californiaBounds, deskResource, workshopResource } from './spatialResources.js';
const assets = '/assets/workshop/';
const hdr = assets + 'bay.loghdr.webp';
function model(
	file: Parameters<typeof workshopResource>[0],
	title: string,
	id: string = file
): SpatialObject {
	const source = workshopResource(file);
	return {
		id,
		title,
		kind: 'object',
		hdr,
		geometry: {
			low: source,
			high: source,
			bounds: file === 'california' ? californiaBounds : undefined
		}
	};
}
const photos = [
	['vineyard', 'Unterwegs zwischen Weinbergen', 'Among the vineyards'],
	['front', 'Die Front mit dem Westfalia-Hochdach', 'Front view of the Westfalia high roof'],
	[
		'side',
		'Die Fahrerseite mit den Fünfspeichenfelgen',
		'Driver’s side with five-spoke alloy wheels'
	],
	['door', 'Die offene Schiebetür unter der Markise', 'Open sliding door beneath the awning'],
	[
		'galley',
		'Blick von der Schiebetür zur Küche und Rückbank',
		'Kitchen and rear bench from the sliding door'
	],
	['kitchen', 'Die Küchenzeile auf der Fahrerseite', 'The kitchen behind the driver’s seat'],
	['loft', 'Das obere Bett mit Fangnetz und Dachluken', 'Upper bunk with safety net and skylights'],
	['evening', 'Die beleuchtete Küchenzeile am Abend', 'Kitchen lighting in the evening'],
	['chest', 'Die rote Werkzeugkiste mit den drei Aufklebern', 'Red tool chest with three stickers'],
	['tools', 'Werkzeuge in den geöffneten Schubladen', 'Tools in the open drawers']
];
export function workshop(locale: Locale, room: ContentPage, bus: ContentPage) {
	const de = locale === 'de';
	const href = pathFor(locale, room.slug);
	const placement = {
		restOnSurface: true,
		// Static key-light projection and contact occlusion travel with the model.
		shadowTile: { index: 0, size: 8, offset: [0, 0] },
		position: [-0.74, 0, 0],
		rotation: [0, -0.85, 0],
		portrait: { position: [-0.24, 0, 0], rotation: [0, -0.43, 0] },
		contacts: [
			[-0.763, 1.103, 0.38],
			[0.763, 1.103, 0.38],
			[-0.763, -1.355, 0.38],
			[0.763, -1.355, 0.38]
		]
	} as const;
	const environment: SpatialScene['environment'] = {
		hdr,
		rotation: 0,
		fit: 'camera-orbit',
		// The walls are 10.65 m from the origin. Leave space for the lift and its lowered arms.
		roomRadius: 8.15,
		depthOfField: { near: 9.5, far: 15, radius: 0.0048 },
		padding: 0.15,
		intensity: 0.33,
		exposure: 0.91,
		// The daylight reaches the architecture without bleaching the camper.
		roomMaterials: {
			plaster: { color: '#fffcf8', intensity: 2.12 },
			fixtures: { color: '#ffffff', intensity: 1.04 },
			glazing: { color: '#e1effa', intensity: 5.45 },
			lens: { color: '#e4f4ff', intensity: 5.65 }
		},
		// Keep floor and furniture in the same depth pass at shallow viewing angles.
		objects: [
			{
				resource: workshopResource('garage'),
				layer: 'room',
				castShadow: false,
				receiveShadow: false
			}
		],
		surface: {
			kind: 'floor',
			// Keep the concrete and tyre prints at vehicle scale across the wider portrait room.
			size: [36.21, 36.21],
			color: '#6b727b',
			roughness: 0.92,
			texture: assets + 'concrete.webp',
			roughnessMap: assets + 'wear.webp',
			shadowAtlas: { texture: assets + 'shade.webp', columns: 2 }
		},
		lights: [
			{ position: [-3, 6, 2.2], intensity: 1.46, color: '#fff0d9' },
			{ position: [4, 2.6, 4], intensity: 0.49, color: '#d2e3ff' }
		],
		themes: {
			dark: {
				taskLights: true,
				intensity: 0.156,
				exposure: 0.87,
				roomMaterials: {
					plaster: { color: '#d8e6ff', intensity: 0.52 },
					fixtures: { color: '#edf3ff', intensity: 0.54 },
					glazing: { color: '#abcafa', intensity: 0.48 },
					lens: { color: '#d3e2f2', intensity: 1.65 }
				},
				lights: [
					{ position: [-3, 5, 1.6], intensity: 1.55, color: '#aecbff' },
					{ position: [3.1, 2.1, 2], intensity: 0.65, color: '#f9eee1' }
				]
			}
		}
	};
	const element: SpatialObject = {
		...model('california', bus.title, bus.id),
		brandId: 'workshop',
		href: pathFor(locale, bus.slug),
		eyebrow: de ? 'Baujahr 1989' : 'Model year 1989',
		description: bus.description,
		pageTitle: bus.title + ' · ' + room.title + ' | Bergjohann',
		// Use a shallower three-quarter view as the automatic fit also enforces rail clearance.
		camera: { azimuth: 59, elevation: 3, fitScale: 1.2 },
		environment,
		environmentOptions: {
			placement,
			surfaceVisibility: 'auto',
			fadeBackgroundWithSurface: true,
			splitSections: 'keep'
		},
		fallbackImage: assets + 'california.webp',
		fallbackImageSize: [1600, 1000],
		features: [
			{
				iconPath: 'M2 17h20L18 6H8L5 12H3z M9 9h6v4H7z',
				label: de
					? 'Westfalia-Hochdach mit Frontfenster'
					: 'Westfalia high roof with panoramic window'
			},
			{
				iconPath: 'M3 4h18v16H3z M3 9h18 M12 9v11 M8 13h1 M15 13h1',
				label: de ? 'Küchenzeile hinter dem Fahrersitz' : 'Kitchen behind the driver’s seat'
			},
			{
				iconPath: 'M3 3v18 M21 3v18 M3 9h18 M3 18h18 M5 6h5 M5 15h5',
				label: de ? 'Zwei Schlafebenen' : 'Two sleeping levels'
			}
		],
		breadcrumbs: [{ label: room.title, href }, { label: bus.title }],
		media: [
			{ kind: 'minimap', id: 'model', label: de ? '3D-Modell' : '3D model' },
			...photos.map(([id, german, english]) => {
				const label = de ? german : english;
				return {
					kind: 'image' as const,
					id,
					label,
					alt: label,
					src: assets + id + '.webp',
					thumbnail: assets + id + '-thumb.webp'
				};
			})
		]
	};
	const cart = {
		position: [2.09, 0, 1.22],
		rotation: [0, -0.36, 0],
		portrait: { position: [1.47, 0, 1.29] }
	} as const;
	const wrench = deskResource('joker');
	const scene: SpatialScene = {
		kind: 'scene',
		id: room.id,
		title: room.title,
		href,
		fallbackImage: assets + 'day.webp',
		portraitFallbackImage: assets + 'day-tall.webp',
		darkFallbackImage: assets + 'night.webp',
		camera: {
			position: [0, 1.11, 7.65],
			target: [0, 1.46, 0],
			fov: 33,
			minAspect: 1.64,
			parallax: 0.55
		},
		portraitCamera: {
			position: [0, 1.85, 7.8],
			target: [0, 1.32, 0],
			fov: 53,
			minAspect: 0.66,
			parallax: 0.38
		},
		environment,
		placements: [
			{ ...placement, id: element.id, object: element, href: element.href },
			{
				...cart,
				shadowTile: { index: 1, size: 2.4, offset: [0, 0] },
				id: 'cart',
				object: model('cart', de ? 'Werkzeugwagen' : 'Tool trolley'),
				href: null
			},
			{
				...cart,
				id: 'toolbox',
				object: model('toolbox', de ? 'Werkzeugkiste' : 'Toolbox'),
				href: null,
				position: [2.09, 0.907, 1.22],
				portrait: { position: [1.47, 0.907, 1.29] },
				restOnSurface: false,
				contacts: []
			},
			{
				id: 'joker',
				object: {
					id: 'joker',
					title: 'Wera Joker',
					kind: 'object',
					hdr,
					geometry: { low: wrench, high: wrench }
				},
				href: null,
				position: [1.24, 0, 1.52],
				rotation: [0, -0.48, 0],
				portrait: { position: [0.79, 0, 1.84] },
				restOnSurface: true,
				scale: 1.88,
				contacts: [
					[-0.078, 0, 0.048],
					[-0.037, 0, 0.04],
					[0, 0, 0.04],
					[0.037, 0, 0.04],
					[0.079, 0, 0.05]
				]
			}
		]
	};
	return { scene, element };
}
