import type { SpatialElementAssetResource } from '@spatial-elements/core';
import shadows from './desk-shadows.json';
import generated from './spatial-assets.json';

// The same file must have the same cache key on both sides of a flight.
// JSON widens the GLB and decoder literals emitted by defineSpatialAsset.
type Assets = typeof generated;
const assets = generated as {
	[Folder in keyof Assets]: Record<keyof Assets[Folder], SpatialElementAssetResource>;
};

export const californiaBounds = generated.workshop.california.bounds as {
	min: [number, number, number];
	max: [number, number, number];
};

// A shared tile lets Spatial Elements move the contact along with the model
// between the desk and its destination.
export const deskShadowAtlas = {
	texture: '/assets/home/shadows.webp',
	columns: Object.keys(shadows).length,
	themeRows: true
};

export function deskShadowTile(id: string) {
	const tile = shadows[id as keyof typeof shadows];
	return tile && { ...tile, offset: [tile.offset[0], tile.offset[1]] as [number, number] };
}

export const workshopResource = (id: keyof Assets['workshop']) => assets.workshop[id];
export const deskResource = (id: keyof Assets['home'] | 'california') =>
	id === 'california' ? workshopResource(id) : assets.home[id];
export const benchResource = (id: keyof Assets['model-making']) => assets['model-making'][id];
