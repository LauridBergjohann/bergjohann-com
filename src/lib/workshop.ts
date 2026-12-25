import { innerWidth, innerHeight } from 'svelte/reactivity/window';
import type { SpatialScene, SpatialObject } from '@spatial-elements/sveltekit';
import type { ContentPage } from '#lib/api/content.js';
import type { Locale } from '#lib/i18n/locale.js';
import { pathFor } from '#lib/i18n/locale.js';

import { deskResource, workshopResource } from './spatialResources.js';
const assets = '/assets/workshop/';
const hdr = '/assets/playground/brick-studio.hdr';
function model(file: string, title: string, id = file): SpatialObject {
	const source = workshopResource(file);
	return { id, title, kind: 'object', hdr, geometry: { low: source, high: source } };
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
// The detail camera fits the whole camper into the available media rectangle.
// Its radius grows from ~7.6 m on desktop to ~15 m in portrait. Resize only
// the background, in steps so browser chrome changes don't rebuild it every frame.
export function garageScale() {
	const aspect = (innerWidth.current ?? 1600) / (innerHeight.current ?? 900);
	if (aspect >= 1.48) return 1;
	if (aspect >= 1.25) return 1.15;
	if (aspect >= 1) return 1.43;
	if (aspect >= 0.72) return 1.25;
	if (aspect >= 0.56) return 1.47;
	return Math.max(1.7, Math.ceil(7.5 / aspect) / 10);
}
export function workshop(locale: Locale, room: ContentPage, bus: ContentPage, scale = 1) {
	const de = locale === 'de';
	const href = pathFor(locale, room.slug);
	const placement = {
		restOnSurface: true,
		shadowTile: { index: 0, size: 6, offset: [0, 0] },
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
	const floorSize = Math.max(36.21, 21.3 * scale);
	const environment: SpatialScene['environment'] = {
		hdr,
		rotation: Math.PI,
		intensity: 0.34,
		exposure: 0.91,
		// Keep floor and furniture in the same depth pass at shallow viewing angles.
		objects: [
			{
				resource: workshopResource('garage'),
				scale,
				layer: 'room',
				castShadow: false,
				receiveShadow: true
			}
		],
		surface: {
			kind: 'floor',
			// Keep the concrete and tyre prints at vehicle scale across the wider portrait room.
			size: [floorSize, floorSize],
			color: '#7a8089',
			roughness: 0.92,
			texture: assets + 'concrete.webp',
			roughnessMap: assets + 'wear.webp',
			shadowAtlas: { texture: assets + 'shade.webp', columns: 1 }
		},
		lights: [
			{ position: [-4, 6, 3], intensity: 2.26, color: '#ffe9d0', castShadow: true },
			{ position: [3, 3, 4], intensity: 0.8, color: '#c2daee' }
		],
		themes: {
			dark: {
				taskLights: true,
				intensity: 0.18,
				exposure: 0.87,
				lights: [
					{ position: [-3, 5, 1.6], intensity: 1.55, color: '#aecbff', castShadow: true },
					{ position: [3.1, 2.1, 2], intensity: 0.65, color: '#ffdbac' }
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
			parallax: 0.55,
			orbit: { pitch: 7, maxZoom: 2.6, pan: 0.18 }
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
				position: [2.019, 0.91, 1.408],
				rotation: [0, -0.36, 0],
				portrait: { position: [1.399, 0.91, 1.478] },
				restOnSurface: false,
				contacts: []
			}
		]
	};
	return { scene, element };
}
