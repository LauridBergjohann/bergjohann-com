import type { SpatialScene } from '@spatial-elements/sveltekit';
import { deskResource } from './spatialResources.js';
import type { CardItem } from '@page-sections/core';

const resource = (id: string) => ({
	url: '/assets/model-making/' + id + '.glb',
	format: 'glb' as const,
	revision: 'bench-3',
	requirements: {
		decoders: ['draco'] as const,
		extensions: [
			'KHR_draco_mesh_compression',
			...(['studio', 'lamp'].includes(id) ? ['KHR_materials_unlit'] : [])
		]
	}
});

export function workbenchScene(
	title: string,
	href: string,
	topics: readonly CardItem[],
	bricks: SpatialScene
): SpatialScene {
	const hdr = bricks.environment.hdr!;
	const model = (id: string, title: string, file = resource(id)) => {
		return { id, title, kind: 'object' as const, hdr, geometry: { low: file, high: file } };
	};
	function link(id: string, object: SpatialScene['placements'][number]['object']) {
		const topic = topics.find((item) => item.id === id)!;
		return { id: object.id, object, href: topic.href, label: topic.title };
	}
	return {
		kind: 'scene',
		id: 'model-making',
		title,
		href,
		fallbackImage: '/assets/model-making/day.webp',
		portraitFallbackImage: '/assets/model-making/day-tall.webp',
		darkFallbackImage: '/assets/model-making/night.webp',
		camera: {
			position: [0, 0.562, 1.242],
			target: [0, 0.222, 0],
			fov: 35.5,
			minAspect: 1.6,
			parallax: 0.65,
			orbit: { yaw: 16, pitch: 9, maxZoom: 2, pan: 0.14 }
		},
		portraitCamera: {
			position: [0, 0.785, 0.98],
			target: [0, 0.201, 0],
			fov: 51,
			minAspect: 0.69,
			parallax: 0.5
		},
		environment: {
			hdr,
			rotation: Math.PI,
			taskLights: true,
			intensity: 0.38,
			exposure: 0.94,
			objects: [{ resource: resource('studio'), castShadow: true, receiveShadow: true }],
			surface: {
				...bricks.environment.surface,
				position: [0, 0, 0.237],
				size: [1.36, 2.8],
				rotation: Math.PI / 2,
				texture: '/assets/model-making/birch.webp',
				previewMaps: undefined,
				normalScale: 0.2,
				roughness: 0.82,
				textureRepeat: [1.24, 2.55]
			},
			lights: [
				{ position: [-1.45, 2.3, 0.97], intensity: 1.86, color: '#fff8ee', castShadow: true },
				{ position: [1, 0.8, 1], intensity: 0.44, color: '#e4efff' }
			],
			themes: {
				dark: {
					taskLights: true,
					intensity: 0.19,
					exposure: 1,
					lights: [
						{ position: [-0.7, 1, 0.4], intensity: 0.81, color: '#a2beff', castShadow: true },
						{ position: [0.4, 0.33, 1], intensity: 0.32, color: '#cedaff' }
					]
				}
			}
		},
		placements: [
			{
				...link('ships', model('boat', 'Riva Aquarama')),
				position: [-0.092, 0.235, -0.311],
				rotation: [0, -0.19, 0]
			},
			{
				...link('brick-design', model('bricks', 'Brick Design', deskResource('bricks'))),
				position: [0.262, 0.0025, 0.071],
				rotation: [0, -0.27, 0],
				restOnSurface: true
			},
			{
				...link('vehicles', model('truck', 'Peterbilt 359')),
				position: [0.11, 0.0025, -0.043],
				rotation: [0, 0.535, 0]
			},
			{
				...link('model-world', model('train', 'NS VIRM · H0')),
				position: [0, 0, 0.227],
				contacts: [],
				rotation: [0, -0.088, 0]
			},
			{
				id: 'transmitter',
				object: model('transmitter', title, deskResource('transmitter')),
				href: null,
				restOnSurface: true,
				position: [0.215, 0.235, -0.312],
				rotation: [0, -0.24, 0],
				scale: 0.91
			},
			{
				id: 'lamp',
				object: model('lamp', 'LUX'),
				href: null,
				contacts: [],
				position: [-0.611, 0, -0.139],
				portrait: { position: [-0.605, 0, -0.139], scale: 1.3 },
				taskLight: {
					position: [0.279, 0.402, 0.017],
					size: [0.001, 0.001, 0.001],
					direction: [1.65, -1, 0.39],
					intensity: 1.27,
					color: '#ffe2b7',
					range: 1.24
				}
			}
		]
	};
}
